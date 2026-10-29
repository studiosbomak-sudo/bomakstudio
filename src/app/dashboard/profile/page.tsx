import { getCurrentProfile } from "@/lib/content";
import { ProfileForm } from "@/components/dashboard/ProfileForm";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getCurrentProfile();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Account
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Profile</h1>
        <p className="mt-3 text-muted-foreground">
          Manage how we address you across the studio.
        </p>
      </div>
      <div className="max-w-md rounded-[24px] border border-border/70 bg-card/70 p-5 shadow-[0_16px_40px_rgba(8,18,28,0.04)]">
        <ProfileForm
          initialName={profile?.full_name ?? ""}
          email={profile?.email ?? ""}
        />
      </div>
    </div>
  );
}
