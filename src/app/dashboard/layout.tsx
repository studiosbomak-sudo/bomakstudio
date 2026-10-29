import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getCurrentProfile } from "@/lib/content";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  const configured = hasSupabaseEnv();

  return (
    <DashboardShell
      name={profile?.full_name}
      email={profile?.email}
      demoMode={!configured}
    >
      {children}
    </DashboardShell>
  );
}
