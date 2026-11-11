import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminOrderDeliverablesForm } from "@/components/admin/AdminOrderDeliverablesForm";
import { AdminOrderStatusForm } from "@/components/admin/AdminOrderStatusForm";
import { getAdminOrder, getAdminOrderDelivery } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import { formatPrice } from "@/lib/mock/data";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Order detail — Admin" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, delivery] = await Promise.all([
    getAdminOrder(id),
    getAdminOrderDelivery(id),
  ]);
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/orders"
          className="text-sm text-muted-foreground transition hover:text-primary"
        >
          ← All orders
        </Link>
        <h1 className="mt-3 font-display text-3xl tracking-tight text-foreground">
          {order.package?.name ?? "Order"}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{order.status}</Badge>
          {delivery?.status === "published" ? (
            <Badge variant="secondary">gallery live</Badge>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {formatDateTime(order.created_at)}
          </p>
        </div>
      </div>

      <div id="deliverables">
        <AdminOrderDeliverablesForm orderId={order.id} delivery={delivery} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border bg-card p-5">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Customer
          </h2>
          <p className="text-foreground">
            {order.profile?.full_name || "Unnamed client"}
          </p>
          <p className="text-sm text-muted-foreground">
            {order.profile?.email ?? "No email"}
          </p>
          <p className="text-xs text-muted-foreground">User ID: {order.user_id}</p>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-card p-5">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Payment
          </h2>
          <p className="font-display text-3xl text-primary">
            {formatPrice(order.amount_cents, order.currency)}
          </p>
          <p className="text-sm text-muted-foreground">
            Package: {order.package?.name ?? order.package_id}
          </p>
          <p className="break-all text-xs text-muted-foreground">
            Stripe session: {order.stripe_session_id ?? "—"}
          </p>
          <div className="pt-2">
            <h3 className="mb-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Update status
            </h3>
            <AdminOrderStatusForm orderId={order.id} status={order.status} />
          </div>
        </div>
      </div>
    </div>
  );
}
