import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderGallery } from "@/components/dashboard/OrderGallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getCurrentProfile,
  getOrderDeliveryForUser,
  getUserOrder,
} from "@/lib/content";
import { signDeliverableUrls } from "@/lib/deliverable-urls";
import { isDeliveryAvailable } from "@/lib/deliveries";
import { formatDateTime } from "@/lib/format-date";
import { formatPrice } from "@/lib/mock/data";

export const metadata = { title: "Order gallery" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) notFound();

  const [order, delivery] = await Promise.all([
    getUserOrder(profile.id, id),
    getOrderDeliveryForUser(profile.id, id),
  ]);
  if (!order) notFound();

  const available = delivery ? isDeliveryAvailable(delivery) : false;
  const signedFiles =
    available && delivery?.files?.length
      ? await signDeliverableUrls(delivery.files)
      : [];

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/dashboard/orders"
          className="text-sm text-muted-foreground transition hover:text-primary"
        >
          ← All orders
        </Link>
        <h1 className="mt-3 font-display text-4xl tracking-tight">
          {order.package?.name ?? "Order"}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{order.status}</Badge>
          <p className="text-sm text-muted-foreground">
            {formatDateTime(order.created_at)} ·{" "}
            {formatPrice(order.amount_cents, order.currency)}
          </p>
        </div>
      </div>

      {!delivery || delivery.status === "draft" ? (
        <Card className="border-dashed">
          <CardContent className="space-y-3 py-10">
            <p className="font-medium">Gallery not ready yet</p>
            <p className="text-sm text-muted-foreground">
              When your edited images and video are published, they will appear
              here for download.
            </p>
          </CardContent>
        </Card>
      ) : delivery.status === "expired" || !available ? (
        <Card className="border-dashed">
          <CardContent className="space-y-3 py-10">
            <p className="font-medium">This gallery is no longer available</p>
            <p className="text-sm text-muted-foreground">
              Delivered media is kept for 60 days after publish, then removed.
              Contact the studio if you need a re-delivery.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/contact" />}
              variant="outline"
            >
              Contact studio
            </Button>
          </CardContent>
        </Card>
      ) : (
        <OrderGallery
          orderId={order.id}
          files={signedFiles}
          expiresAt={delivery.expires_at}
          packageName={order.package?.name ?? "gallery"}
        />
      )}
    </div>
  );
}
