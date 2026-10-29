import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminInboxReplyForm } from "@/components/admin/AdminInboxReplyForm";
import { AdminInquiryStatusForm } from "@/components/admin/AdminInquiryStatusForm";
import { getAdminInquiry } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Inquiry — Admin" };

export default async function AdminInboxDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const inquiry = await getAdminInquiry(id);
  if (!inquiry) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/inbox"
          className="text-sm text-muted-foreground transition hover:text-primary"
        >
          ← Inbox
        </Link>
        <h1 className="mt-3 font-display text-3xl tracking-tight text-foreground">
          {inquiry.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{inquiry.email}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatDateTime(inquiry.created_at)}
        </p>
      </div>

      <div className="max-w-sm space-y-3 rounded-xl border border-border bg-card p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Status
        </p>
        <AdminInquiryStatusForm inquiryId={inquiry.id} status={inquiry.status} />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Badge variant="outline">Original message</Badge>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {inquiry.message}
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Thread
        </h2>
        {(inquiry.replies ?? []).length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No replies yet.
          </p>
        ) : (
          inquiry.replies?.map((reply) => (
            <div
              key={reply.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{formatDateTime(reply.created_at)}</span>
                <Badge variant="outline">
                  {reply.email_sent ? "Emailed" : "Saved only"}
                </Badge>
              </div>
              <p className="whitespace-pre-wrap text-sm text-foreground/90">
                {reply.body}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="max-w-xl rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Reply to client
        </h2>
        <AdminInboxReplyForm inquiryId={inquiry.id} />
      </div>
    </div>
  );
}
