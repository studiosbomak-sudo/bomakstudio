import Link from "next/link";
import { getAdminDeliveryQueue } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import { formatPrice } from "@/lib/mock/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Client deliveries — Admin" };

function deliveryLabel(item: Awaited<ReturnType<typeof getAdminDeliveryQueue>>[number]) {
  const status = item.delivery?.status;
  if (status === "published") return { label: "Live for client", variant: "secondary" as const };
  if (status === "expired") return { label: "Expired", variant: "outline" as const };
  if (item.file_count > 0) return { label: "Draft — ready to publish", variant: "outline" as const };
  return { label: "Needs upload", variant: "outline" as const };
}

export default async function AdminDeliveriesPage() {
  const queue = await getAdminDeliveryQueue();
  const needsWork = queue.filter(
    (item) => item.delivery?.status !== "published" && item.status === "paid",
  );
  const live = queue.filter((item) => item.delivery?.status === "published");

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Business
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Client deliveries
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Send finished photos and video to a client here. Open an order → upload
          files → publish. Clients then download from their dashboard under{" "}
          <span className="text-foreground">Galleries</span> (available for 60 days).
        </p>
      </div>

      <div className="rounded-xl border border-primary/25 bg-primary/5 p-5">
        <h2 className="font-medium text-foreground">How to deliver a shoot</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Pick a paid booking below (or open any order).</li>
          <li>Upload images and/or video on the order page.</li>
          <li>Click <span className="text-foreground">Publish gallery</span> — the client gets an email and can download.</li>
        </ol>
      </div>

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Needs delivery ({needsWork.length})
        </h2>
        {needsWork.map((item) => {
          const badge = deliveryLabel(item);
          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-4"
            >
              <div className="space-y-1">
                <p className="font-medium">
                  {item.package?.name ?? "Service package"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.profile?.full_name || item.profile?.email || "Client"}
                  {" · "}
                  {formatDateTime(item.created_at)}
                  {" · "}
                  {item.file_count} file{item.file_count === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{item.status}</Badge>
                <Badge variant={badge.variant}>{badge.label}</Badge>
                <Button
                  nativeButton={false}
                  render={<Link href={`/admin/orders/${item.id}#deliverables`} />}
                  size="sm"
                >
                  Upload & publish
                </Button>
              </div>
            </div>
          );
        })}
        {needsWork.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No paid orders waiting for a gallery. New paid bookings will show up here.
          </p>
        ) : null}
      </section>

      {live.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Live galleries ({live.length})
          </h2>
          {live.map((item) => (
            <Link
              key={item.id}
              href={`/admin/orders/${item.id}#deliverables`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-4 transition hover:border-primary/40"
            >
              <div className="space-y-1">
                <p className="font-medium">
                  {item.package?.name ?? "Service package"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.profile?.full_name || item.profile?.email || "Client"}
                  {item.delivery?.expires_at
                    ? ` · until ${formatDateTime(item.delivery.expires_at)}`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">Live for client</Badge>
                <p className="font-display text-lg text-primary">
                  {formatPrice(item.amount_cents, item.currency)}
                </p>
              </div>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}
