import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentProfile } from "@/lib/content";
import { getStripeMode, hasSupabaseEnv } from "@/lib/supabase/env";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  const supabaseOk = hasSupabaseEnv();
  const stripeMode = getStripeMode();
  const stripeLabel =
    stripeMode === "live"
      ? "live"
      : stripeMode === "demo"
        ? "demo"
        : "missing";

  return (
    <AdminShell
      email={profile?.email ?? "demo / not connected"}
      supabaseOk={supabaseOk}
      stripeLabel={stripeLabel}
    >
      {children}
    </AdminShell>
  );
}
