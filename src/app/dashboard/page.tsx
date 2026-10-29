import { DashboardHome } from "@/components/dashboard/DashboardHome";
import { getCurrentProfile, getStudioUpdates, getUserOrders } from "@/lib/content";
import { studioUpdates as mockUpdates } from "@/lib/mock/data";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  const updates = hasSupabaseEnv() ? await getStudioUpdates() : mockUpdates;
  const orders = profile ? await getUserOrders(profile.id) : [];
  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <DashboardHome
      firstName={firstName}
      orderCount={orders.length}
      updates={updates}
    />
  );
}
