import { AdminAllowlistForm } from "@/components/admin/AdminAllowlistForm";
import { AdminNotificationSettingsForm } from "@/components/admin/AdminNotificationSettingsForm";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import {
  getAdminAuditLog,
  getAdminEmailAllowlist,
  getNotificationSettings,
  getSiteSettings,
} from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";

export const metadata = { title: "Admin · Settings" };

export default async function AdminSettingsPage() {
  const [settings, emails, audit, notificationSettings] = await Promise.all([
    getSiteSettings(),
    getAdminEmailAllowlist(),
    getAdminAuditLog(12),
    getNotificationSettings(),
  ]);

  const resendConfigured = Boolean(process.env.RESEND_API_KEY);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Bomak Studios <onboarding@resend.dev>";

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Commerce
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Site settings
        </h1>
        <p className="mt-3 text-muted-foreground">
          Studio identity, email notifications, access, and recent admin activity.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <AdminSettingsForm settings={settings} />
        <AdminAllowlistForm emails={emails} />
        <AdminNotificationSettingsForm
          settings={notificationSettings}
          resendConfigured={resendConfigured}
          fromEmail={fromEmail}
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Recent admin activity
        </h2>
        <div className="mt-4 space-y-2">
          {audit.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5 text-sm"
            >
              <p className="text-foreground">
                <span className="text-primary">{entry.action}</span>{" "}
                {entry.entity}
                {entry.entity_id ? ` · ${entry.entity_id}` : ""}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime(entry.created_at)}
              </p>
            </div>
          ))}
          {audit.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audited actions yet.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
