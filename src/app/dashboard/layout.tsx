import { AnnouncementPopup } from "@/components/announcements/AnnouncementPopup";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getActiveAnnouncementPopup, getCurrentProfile } from "@/lib/content";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = hasSupabaseEnv();
  const [profile, announcement] = await Promise.all([
    getCurrentProfile(),
    getActiveAnnouncementPopup(),
  ]);

  return (
    <DashboardShell
      name={profile?.full_name}
      email={profile?.email}
      demoMode={!configured}
    >
      {children}
      <AnnouncementPopup announcement={announcement} scope="dashboard" />
    </DashboardShell>
  );
}
