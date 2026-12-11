import { AdminAnnouncementPopupToggle } from "@/components/admin/AdminAnnouncementPopupToggle";
import { AdminUpdateForm } from "@/components/admin/AdminUpdateForm";
import { Badge } from "@/components/ui/badge";
import { getSiteSettings, getStudioUpdates } from "@/lib/content";
import { siteSettings as mockSettings, studioUpdates as mockUpdates } from "@/lib/mock/data";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export const metadata = { title: "Admin · Updates" };

export default async function AdminUpdatesPage() {
  const configured = hasSupabaseEnv();
  const [updates, settings] = await Promise.all([
    configured ? getStudioUpdates() : Promise.resolve(mockUpdates),
    configured ? getSiteSettings() : Promise.resolve(mockSettings),
  ]);

  const popupEnabled = settings.announcement_popup_enabled;
  const activeId = popupEnabled && updates[0] ? updates[0].id : null;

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
          Posts appear on the client dashboard feed. When the popup is enabled,
          the latest post also shows once per visit on the public site and when
          clients open their dashboard.
        </p>
      </div>

      <AdminAnnouncementPopupToggle enabled={popupEnabled} />

      <div className="grid gap-8 lg:grid-cols-2">
        <AdminUpdateForm />
        <div className="space-y-3">
          {updates.map((u) => (
            <article
              key={u.id}
              className="rounded-xl border border-border bg-card p-4 transition hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-foreground">{u.title}</p>
                {activeId === u.id ? (
                  <Badge variant="secondary">Active popup</Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{u.body}</p>
            </article>
          ))}
          {updates.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No updates yet. Post one above — it becomes the popup content when
              the toggle is on.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
