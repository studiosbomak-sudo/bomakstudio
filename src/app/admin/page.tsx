import { AdminOverview } from "@/components/admin/AdminOverview";
import {
  getAdminOrderCounts,
  getAdminUserCount,
  getBlogPosts,
  getPortfolioProjects,
  getServicePackages,
  getUnreadInquiryCount,
} from "@/lib/content";
import { getStripeMode, hasSupabaseEnv } from "@/lib/supabase/env";

export const metadata = { title: "Admin" };

export default async function AdminHomePage() {
  const [projects, posts, packages, orderCounts, unreadInquiries, userCount] =
    await Promise.all([
      getPortfolioProjects(),
      getBlogPosts(),
      getServicePackages(),
      getAdminOrderCounts(),
      getUnreadInquiryCount(),
      getAdminUserCount(),
    ]);

  const stripeMode = getStripeMode();
  const stripeLabel =
    stripeMode === "live"
      ? "Ready"
      : stripeMode === "demo"
        ? "Demo"
        : "Add keys";

  return (
    <AdminOverview
      projectCount={projects.length}
      postCount={posts.length}
      packageCount={packages.length}
      orderCount={orderCounts.all}
      pendingOrderCount={orderCounts.pending}
      unreadInquiryCount={unreadInquiries}
      userCount={userCount}
      supabaseReady={hasSupabaseEnv()}
      stripeLabel={stripeLabel}
      stripeReady={stripeMode !== "off"}
    />
  );
}
