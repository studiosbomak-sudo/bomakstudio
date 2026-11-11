import Link from "next/link";
import { getCurrentProfile, getUserOrders } from "@/lib/content";
import { isDeliveryAvailable } from "@/lib/deliveries";
import { formatDateTime } from "@/lib/format-date";
import { formatPrice } from "@/lib/mock/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const profile = await getCurrentProfile();
  const orders = profile ? await getUserOrders(profile.id) : [];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Bookings
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Orders</h1>
        <p className="mt-3 text-muted-foreground">
          Bookings and payment status. When photos/video are ready, open an order
          or go to{" "}
          <Link href="/dashboard/galleries" className="text-primary underline-offset-2 hover:underline">
            My downloads
          </Link>
          .
        </p>
      </div>

      <div className="space-y-3">
        {orders.map((order) => {
          const delivery = order.delivery;
          const galleryLive = delivery
            ? isDeliveryAvailable(delivery)
            : false;
          return (
            <Card
              key={order.id}
              className="border-border/70 transition duration-300 hover:-translate-y-0.5 hover:border-primary/35"
            >
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">
                    {order.package?.name ?? "Service package"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{order.status}</Badge>
                    {galleryLive ? (
                      <Badge variant="secondary">gallery ready</Badge>
                    ) : delivery?.status === "expired" ? (
                      <Badge variant="outline">gallery expired</Badge>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-xl text-primary">
                    {formatPrice(order.amount_cents, order.currency)}
                  </p>
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/orders/${order.id}`} />}
                    variant="outline"
                    size="sm"
                  >
                    {galleryLive ? "Open gallery" : "View"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {orders.length === 0 ? (
          <Card className="border-dashed border-border/80">
            <CardContent className="flex flex-col items-start gap-4 py-10">
              <p className="text-sm text-muted-foreground">
                No orders yet — when you book, they’ll land softly here.
              </p>
              <Button
                nativeButton={false}
                render={<Link href="/services" />}
                variant="outline"
              >
                Browse packages
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
