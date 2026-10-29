import { AdminUpdateForm } from "@/components/admin/AdminUpdateForm";
import { getStudioUpdates } from "@/lib/content";
import { studioUpdates as mockUpdates } from "@/lib/mock/data";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export const metadata = { title: "Admin · Updates" };

export default async function AdminUpdatesPage() {
  const updates = hasSupabaseEnv() ? await getStudioUpdates() : mockUpdates;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Content
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Studio updates
        </h1>
        <p className="mt-3 text-muted-foreground">
          Announcements shown on the client dashboard.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <AdminUpdateForm />
        <div className="space-y-3">
          {updates.map((u) => (
            <article
              key={u.id}
              className="rounded-xl border border-border bg-card p-4 transition hover:border-primary/40"
            >
              <p className="font-medium text-foreground">{u.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{u.body}</p>
            </article>
          ))}
          {updates.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No updates yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
