import {
  defaultAboutContent,
  defaultFaqContent,
  defaultHeaderContent,
  defaultHomepageContent,
} from "@/lib/cms/defaults";
import { mergeContent } from "@/lib/cms/merge";
import type {
  AboutContent,
  FaqContent,
  HeaderContent,
  HomepageContent,
  PageContentKey,
} from "@/lib/cms/types";
import {
  blogPosts as mockBlog,
  portfolioProjects as mockProjects,
  servicePackages as mockPackages,
  siteSettings as mockSettings,
  studioUpdates as mockUpdates,
} from "@/lib/mock/data";
import type {
  BlogPost,
  ContactInquiry,
  InquiryStatus,
  MediaAsset,
  NotificationPreferences,
  NotificationSettings,
  Order,
  OrderDeliverableFile,
  OrderDelivery,
  OrderStatus,
  OrderStatusCounts,
  PortfolioGalleryItem,
  PortfolioProject,
  ActiveAnnouncementPopup,
  Profile,
  ServicePackage,
  SiteSettings,
  StudioUpdate,
} from "@/lib/types";
import { portfolioMediaBySlug } from "@/lib/mock/data";
import { getStripeMode, hasSupabaseEnv } from "@/lib/supabase/env";

const pageDefaults = {
  homepage: defaultHomepageContent,
  header: defaultHeaderContent,
  about: defaultAboutContent,
  faq: defaultFaqContent,
} as const;

async function getPageDocument<K extends PageContentKey>(
  key: K,
): Promise<(typeof pageDefaults)[K]> {
  const base = structuredClone(pageDefaults[key]);
  const supabase = await getServerSupabase();
  if (!supabase) return base;

  const { data, error } = await supabase
    .from("page_content")
    .select("content")
    .eq("key", key)
    .maybeSingle();

  if (error || !data?.content) return base;

  return mergeContent(
    base as Record<string, unknown>,
    data.content,
  ) as (typeof pageDefaults)[K];
}

export async function getHomepageContent(): Promise<HomepageContent> {
  return getPageDocument("homepage");
}

export async function getHeaderContent(): Promise<HeaderContent> {
  return getPageDocument("header");
}

export async function getAboutContent(): Promise<AboutContent> {
  return getPageDocument("about");
}

export async function getFaqContent(): Promise<FaqContent> {
  return getPageDocument("faq");
}

async function getServerSupabase() {
  if (!hasSupabaseEnv()) return null;
  try {
    const { createClient } = await import("@/lib/supabase/server");
    return createClient();
  } catch {
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockSettings;

  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (!data) return mockSettings;

  return {
    ...(data as SiteSettings),
    announcement_popup_enabled: Boolean(
      (data as SiteSettings).announcement_popup_enabled,
    ),
  };
}

export async function getActiveAnnouncementPopup(): Promise<ActiveAnnouncementPopup> {
  if (!hasSupabaseEnv()) {
    return { enabled: false, update: null };
  }

  try {
    // Use service role: studio_updates select is authenticated-only under RLS,
    // but the public site popup must work for anonymous visitors.
    const { createAdminClient } = await import("@/lib/supabase/server");
    const supabase = createAdminClient();

    const [{ data: settings }, { data: updates }] = await Promise.all([
      supabase
        .from("site_settings")
        .select("announcement_popup_enabled")
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("studio_updates")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1),
    ]);

    if (!settings?.announcement_popup_enabled) {
      return { enabled: false, update: null };
    }

    const latest = (updates as StudioUpdate[] | null)?.[0] ?? null;
    if (!latest) {
      return { enabled: false, update: null };
    }

    return { enabled: true, update: latest };
  } catch {
    return { enabled: false, update: null };
  }
}

export async function getPortfolioProjects(opts?: {
  featured?: boolean;
}): Promise<PortfolioProject[]> {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return opts?.featured
      ? mockProjects.filter((p) => p.featured)
      : mockProjects;
  }

  let query = supabase
    .from("portfolio_projects")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (opts?.featured) query = query.eq("featured", true);

  const { data, error } = await query;
  if (error || !data) {
    return opts?.featured
      ? mockProjects.filter((project) => project.featured)
      : mockProjects;
  }
  return data as PortfolioProject[];
}

export async function getAdminPortfolioProjects(): Promise<PortfolioProject[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockProjects;

  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return mockProjects;
  return data as PortfolioProject[];
}

export async function getAdminPortfolioProject(
  id: string,
): Promise<PortfolioProject | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockProjects.find((p) => p.id === id) ?? null;

  const { data } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return (data as PortfolioProject) ?? null;
}

export async function getAdminAuditLog(limit = 20) {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("admin_audit_log")
    .select("id, action, entity, entity_id, created_at, actor_id")
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

export async function getAdminEmailAllowlist(): Promise<string[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("admin_email_allowlist")
    .select("email")
    .order("email");

  return (data ?? []).map((row) => row.email as string);
}

export async function getPortfolioBySlug(
  slug: string,
): Promise<PortfolioProject | null> {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return mockProjects.find((p) => p.slug === slug) ?? null;
  }

  const { data } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  return (data as PortfolioProject) ?? null;
}

export async function getPortfolioMedia(
  projectId: string,
  slug?: string,
): Promise<MediaAsset[]> {
  const supabase = await getServerSupabase();
  if (!supabase) {
    const urls = slug ? portfolioMediaBySlug[slug] ?? [] : [];
    return urls.map((url, index) => ({
      id: `${slug}-${index}`,
      project_id: projectId,
      type: "image" as const,
      url,
      alt: slug?.replaceAll("-", " ") ?? null,
      sort_order: index,
    }));
  }

  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];

  const seen = new Set<string>();
  return (data as MediaAsset[]).filter((asset) => {
    if (!asset.url || seen.has(asset.url)) return false;
    seen.add(asset.url);
    return true;
  });
}

export async function getPortfolioGalleryItems(): Promise<PortfolioGalleryItem[]> {
  const projects = await getPortfolioProjects();
  const items: PortfolioGalleryItem[] = [];
  const supabase = await getServerSupabase();

  let mediaByProject = new Map<string, MediaAsset[]>();

  if (supabase && projects.length) {
    const { data } = await supabase
      .from("media_assets")
      .select("*")
      .in(
        "project_id",
        projects.map((project) => project.id),
      )
      .order("sort_order", { ascending: true });

    for (const asset of (data as MediaAsset[] | null) ?? []) {
      const list = mediaByProject.get(asset.project_id) ?? [];
      list.push(asset);
      mediaByProject.set(asset.project_id, list);
    }
  } else {
    mediaByProject = new Map(
      projects.map((project) => [
        project.id,
        (portfolioMediaBySlug[project.slug] ?? []).map((url, index) => ({
          id: `${project.slug}-${index}`,
          project_id: project.id,
          type: "image" as const,
          url,
          alt: project.category,
          sort_order: index,
        })),
      ]),
    );
  }

  const seenUrls = new Set<string>();

  for (const project of projects) {
    if (project.cover_url && !seenUrls.has(project.cover_url)) {
      seenUrls.add(project.cover_url);
      items.push({
        id: `${project.id}-cover`,
        url: project.cover_url,
        category: project.category,
        slug: project.slug,
        title: project.title,
      });
    }

    for (const asset of mediaByProject.get(project.id) ?? []) {
      if (!asset.url || seenUrls.has(asset.url) || asset.url === project.cover_url) {
        continue;
      }
      seenUrls.add(asset.url);
      items.push({
        id: asset.id,
        url: asset.url,
        category: project.category,
        slug: project.slug,
        title: project.title,
      });
    }
  }

  return items;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockBlog.filter((p) => p.published);

  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (error || !data) return mockBlog.filter((post) => post.published);
  return data as BlogPost[];
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockBlog.find((p) => p.slug === slug) ?? null;

  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  return (data as BlogPost) ?? null;
}

export async function getServicePackages(): Promise<ServicePackage[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockPackages.filter((p) => p.active);

  const { data, error } = await supabase
    .from("service_packages")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    if (getStripeMode() === "demo") {
      return mockPackages.filter((pkg) => pkg.active);
    }
  }

  return (data as ServicePackage[]) ?? [];
}

export async function getServicePackage(
  id: string,
): Promise<ServicePackage | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockPackages.find((p) => p.id === id) ?? null;

  const { data } = await supabase
    .from("service_packages")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return (data as ServicePackage) ?? null;
}

export async function getStudioUpdates(): Promise<StudioUpdate[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return mockUpdates;

  const { data } = await supabase
    .from("studio_updates")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (data as StudioUpdate[]) ?? [];
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (data as Profile) ?? null;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("orders")
    .select(
      "*, package:service_packages(*), delivery:order_deliveries(id, status, published_at, expires_at)",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return ((data as Order[]) ?? []).map((order) => ({
    ...order,
    delivery: Array.isArray(order.delivery)
      ? (order.delivery[0] ?? null)
      : (order.delivery ?? null),
  }));
}

export async function getUserOrder(
  userId: string,
  orderId: string,
): Promise<Order | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("orders")
    .select("*, package:service_packages(*)")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  return (data as Order) ?? null;
}

export async function getOrderDeliveryForUser(
  userId: string,
  orderId: string,
): Promise<OrderDelivery | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("order_deliveries")
    .select("*, files:order_deliverable_files(*)")
    .eq("order_id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return null;

  const delivery = data as OrderDelivery;
  if (delivery.files) {
    delivery.files = [...delivery.files].sort(
      (a, b) => a.sort_order - b.sort_order,
    );
  }
  return delivery;
}

export async function getPublishedDeliveriesForUser(
  userId: string,
): Promise<
  Array<
    OrderDelivery & {
      order?: Pick<Order, "id" | "amount_cents" | "currency" | "created_at"> & {
        package?: ServicePackage | null;
      };
    }
  >
> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("order_deliveries")
    .select(
      "*, order:orders(id, amount_cents, currency, created_at, package:service_packages(*))",
    )
    .eq("user_id", userId)
    .in("status", ["published", "expired"])
    .order("published_at", { ascending: false });

  return (data as Array<
    OrderDelivery & {
      order?: Pick<Order, "id" | "amount_cents" | "currency" | "created_at"> & {
        package?: ServicePackage | null;
      };
    }
  >) ?? [];
}

export async function getAdminOrderDelivery(
  orderId: string,
): Promise<OrderDelivery | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("order_deliveries")
    .select("*, files:order_deliverable_files(*)")
    .eq("order_id", orderId)
    .maybeSingle();

  if (!data) return null;

  const delivery = data as OrderDelivery;
  if (delivery.files) {
    delivery.files = [...delivery.files].sort(
      (a, b) => a.sort_order - b.sort_order,
    );
  }
  return delivery;
}

export type AdminDeliveryQueueItem = Order & {
  delivery: OrderDelivery | null;
  file_count: number;
};

export async function getAdminDeliveryQueue(): Promise<AdminDeliveryQueueItem[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select(
      "*, package:service_packages(*), profile:profiles(id, email, full_name), delivery:order_deliveries(*, files:order_deliverable_files(id))",
    )
    .in("status", ["paid", "pending"])
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return (data as Array<Order & { delivery?: OrderDelivery | OrderDelivery[] | null }>).map(
    (order) => {
      const delivery = Array.isArray(order.delivery)
        ? (order.delivery[0] ?? null)
        : (order.delivery ?? null);
      const fileCount = delivery?.files?.length ?? 0;
      return {
        ...order,
        delivery,
        file_count: fileCount,
      };
    },
  );
}

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const supabase = await getServerSupabase();
  const fallback: NotificationSettings = {
    id: 1,
    email_order_paid: true,
    email_delivery_ready: true,
    email_expiry_warning: true,
    email_contact_inquiry: true,
    reply_to_override: null,
    updated_at: new Date(0).toISOString(),
  };
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("notification_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (data as NotificationSettings) ?? fallback;
}

export async function getNotificationPreferences(
  userId: string,
): Promise<NotificationPreferences> {
  const supabase = await getServerSupabase();
  const fallback: NotificationPreferences = {
    user_id: userId,
    email_order_paid: true,
    email_delivery_ready: true,
    email_expiry_warning: true,
    updated_at: new Date(0).toISOString(),
  };
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (data) return data as NotificationPreferences;

  const { data: created } = await supabase
    .from("notification_preferences")
    .upsert({ user_id: userId }, { onConflict: "user_id" })
    .select("*")
    .maybeSingle();

  return (created as NotificationPreferences) ?? fallback;
}

export type { OrderDeliverableFile };

export async function getAdminOrders(status?: OrderStatus): Promise<Order[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  let query = supabase
    .from("orders")
    .select("*, package:service_packages(*), profile:profiles(id, email, full_name)")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Order[];
}

export async function getAdminOrder(id: string): Promise<Order | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("orders")
    .select("*, package:service_packages(*), profile:profiles(id, email, full_name)")
    .eq("id", id)
    .maybeSingle();

  return (data as Order) ?? null;
}

export async function getAdminOrderCounts(): Promise<OrderStatusCounts> {
  const empty: OrderStatusCounts = {
    all: 0,
    pending: 0,
    paid: 0,
    cancelled: 0,
    refunded: 0,
  };
  const supabase = await getServerSupabase();
  if (!supabase) return empty;

  const { data } = await supabase.from("orders").select("status");
  if (!data) return empty;

  const counts = { ...empty };
  for (const row of data) {
    const status = row.status as OrderStatus;
    counts.all += 1;
    if (status in counts) counts[status] += 1;
  }
  return counts;
}

export async function getUnreadInquiryCount(): Promise<number> {
  const supabase = await getServerSupabase();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("contact_inquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "unread");

  if (error) return 0;
  return count ?? 0;
}

export async function getAdminUserCount(): Promise<number> {
  const supabase = await getServerSupabase();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (error) return 0;
  return count ?? 0;
}

export async function getAdminInquiries(
  status?: InquiryStatus,
): Promise<ContactInquiry[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return [];

  let query = supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as ContactInquiry[];
}

export async function getAdminInquiry(
  id: string,
): Promise<ContactInquiry | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("contact_inquiries")
    .select("*, replies:contact_replies(*)")
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;

  const inquiry = data as ContactInquiry;
  if (inquiry.replies) {
    inquiry.replies = [...inquiry.replies].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
  }
  return inquiry;
}
