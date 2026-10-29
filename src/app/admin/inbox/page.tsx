import Link from "next/link";
import { getAdminInquiries } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import type { InquiryStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Inbox — Admin" };

const FILTERS: Array<"all" | InquiryStatus> = [
  "all",
  "unread",
  "read",
  "archived",
];

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: rawStatus } = await searchParams;
  const statusFilter =
    rawStatus && FILTERS.includes(rawStatus as InquiryStatus)
      ? (rawStatus as InquiryStatus)
      : undefined;

  const inquiries = await getAdminInquiries(statusFilter);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Business
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Inbox</h1>
        <p className="mt-3 text-muted-foreground">
          Contact form messages. Reply from a thread to email the client when Resend is
          configured.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter === "all" ? !statusFilter : statusFilter === filter;
          const href =
            filter === "all" ? "/admin/inbox" : `/admin/inbox?status=${filter}`;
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
              {filter}
            </Link>
          );
        })}
      </div>

      <div className="space-y-3">
        {inquiries.map((inquiry) => (
          <Link
            key={inquiry.id}
            href={`/admin/inbox/${inquiry.id}`}
            className="block rounded-xl border border-border bg-card px-4 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-primary/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{inquiry.name}</p>
                <p className="text-xs text-muted-foreground">
                  {inquiry.email} · {formatDateTime(inquiry.created_at)}
                </p>
              </div>
              <Badge variant="outline">{inquiry.status}</Badge>
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
              {inquiry.message}
            </p>
          </Link>
        ))}
        {inquiries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
            No messages in this filter.
          </p>
        ) : null}
      </div>
    </div>
  );
}
