import Link from "next/link";
import {
  getCurrentProfile,
  getPublishedDeliveriesForUser,
} from "@/lib/content";
import { daysUntilExpiry, isDeliveryAvailable } from "@/lib/deliveries";
import { formatDateTime } from "@/lib/format-date";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Galleries" };

export default async function GalleriesPage() {
  const profile = await getCurrentProfile();
  const deliveries = profile
    ? await getPublishedDeliveriesForUser(profile.id)
    : [];

  const live = deliveries.filter((d) => isDeliveryAvailable(d));
  const expired = deliveries.filter((d) => !isDeliveryAvailable(d));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Deliverables
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">My downloads</h1>
        <p className="mt-3 text-muted-foreground">
          This is where you receive finished photos and video from Bomak Studios.
          When the studio publishes your gallery, it appears below for 60 days.
        </p>
      </div>

      <div className="space-y-3">
        {live.map((delivery) => {
          const daysLeft = daysUntilExpiry(delivery.expires_at);
          return (
            <Card
              key={delivery.id}
              className="border-border/70 transition duration-300 hover:-translate-y-0.5 hover:border-primary/35"
            >
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    {delivery.order?.package?.name ?? "Session gallery"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">Available</Badge>
                    {delivery.expires_at ? (
                      <p className="text-xs text-muted-foreground">
                        Until {formatDateTime(delivery.expires_at)}
                        {daysLeft !== null ? ` · ${daysLeft}d left` : ""}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Button
                  nativeButton={false}
                  render={
                    <Link href={`/dashboard/orders/${delivery.order_id}`} />
                  }
                >
                  Open gallery
                </Button>
              </CardContent>
            </Card>
          );
        })}

        {live.length === 0 ? (
          <Card className="border-dashed border-border/80">
            <CardContent className="flex flex-col items-start gap-4 py-10">
              <p className="text-sm text-muted-foreground">
                Nothing to download yet. After your shoot is edited, the studio
                publishes a private gallery here — then you can download files or
                a full zip.
              </p>
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/orders" />}
                variant="outline"
              >
                View orders
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {expired.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Expired
          </h2>
          {expired.map((delivery) => (
            <Card key={delivery.id} className="opacity-70">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="text-sm font-medium">
                    {delivery.order?.package?.name ?? "Session gallery"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Expired{" "}
                    {delivery.expires_at
                      ? formatDateTime(delivery.expires_at)
                      : ""}
                  </p>
                </div>
                <Badge variant="outline">Expired</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
