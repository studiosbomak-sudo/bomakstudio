import {
  getCurrentProfile,
  getNotificationPreferences,
} from "@/lib/content";
import { NotificationPreferencesForm } from "@/components/dashboard/NotificationPreferencesForm";
import { ProfileForm } from "@/components/dashboard/ProfileForm";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  const preferences = profile
    ? await getNotificationPreferences(profile.id)
    : null;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Account
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Profile</h1>
        <p className="mt-3 text-muted-foreground">
          Manage how we address you and which emails you receive.
        </p>
      </div>
      <div className="grid max-w-3xl gap-6 lg:grid-cols-2">
        <div className="rounded-[24px] border border-border/70 bg-card/70 p-5 shadow-[0_16px_40px_rgba(8,18,28,0.04)]">
          <ProfileForm
            initialName={profile?.full_name ?? ""}
            email={profile?.email ?? ""}
          />
        </div>
        {preferences ? (
          <NotificationPreferencesForm preferences={preferences} />
        ) : null}
      </div>
    </div>
  );
}
