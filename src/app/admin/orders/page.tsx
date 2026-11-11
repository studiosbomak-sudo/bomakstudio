import Link from "next/link";
import { getAdminOrderCounts, getAdminOrders } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import { formatPrice } from "@/lib/mock/data";
import type { OrderStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Orders — Admin" };

const FILTERS: Array<"all" | OrderStatus> = [
  "all",
  "pending",
  "paid",
  "cancelled",
  "refunded",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: rawStatus } = await searchParams;
  const statusFilter =
    rawStatus && FILTERS.includes(rawStatus as OrderStatus)
      ? (rawStatus as OrderStatus)
      : undefined;

  const [orders, counts] = await Promise.all([
    getAdminOrders(statusFilter),
    getAdminOrderCounts(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Business
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Orders</h1>
        <p className="mt-3 text-muted-foreground">
          View bookings and payment status. To send photos/video to a client, open
          an order (or use{" "}
          <Link href="/admin/deliveries" className="text-primary underline-offset-2 hover:underline">
            Deliveries
          </Link>
          ).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter === "all" ? !statusFilter : statusFilter === filter;
          const count = filter === "all" ? counts.all : counts[filter];
          const href =
            filter === "all" ? "/admin/orders" : `/admin/orders?status=${filter}`;
          return (
            <Link
              key={filter}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {filter} ({count})
            </Link>
          );
        })}
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/admin/orders/${order.id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-primary/40"
          >
            <div className="space-y-1">
              <p className="font-medium">
                {order.package?.name ?? "Service package"}
              </p>
              <p className="text-xs text-muted-foreground">
                {order.profile?.full_name || order.profile?.email || order.user_id}
                {" · "}
                {formatDateTime(order.created_at)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{order.status}</Badge>
              <p className="font-display text-xl text-primary">
                {formatPrice(order.amount_cents, order.currency)}
              </p>
            </div>
          </Link>
        ))}
        {orders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
            No orders in this filter.
          </p>
        ) : null}
      </div>
    </div>
  );
}
