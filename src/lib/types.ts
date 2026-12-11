export type UserRole = "admin" | "client";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
};

export type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  cover_url: string;
  category: string;
  excerpt: string | null;
  body: string | null;
  published: boolean;
  featured: boolean;
  created_at: string;
};

export type MediaAsset = {
  id: string;
  project_id: string;
  type: "image" | "video";
  url: string;
  alt: string | null;
  sort_order: number;
};

export type PortfolioGalleryItem = {
  id: string;
  url: string;
  category: string;
  slug: string;
  title: string;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  excerpt: string | null;
  content: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
};

export type StudioUpdate = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

export type ServicePackage = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  currency: string;
  stripe_price_id: string | null;
  features: string[];
  active: boolean;
  sort_order: number;
};

export type OrderStatus = "pending" | "paid" | "cancelled" | "refunded";

export type Order = {
  id: string;
  user_id: string;
  package_id: string;
  stripe_session_id: string | null;
  status: OrderStatus;
  amount_cents: number;
  currency: string;
  created_at: string;
  package?: ServicePackage;
  profile?: Pick<Profile, "id" | "email" | "full_name"> | null;
  delivery?: OrderDelivery | null;
};

export type OrderStatusCounts = Record<OrderStatus, number> & { all: number };

export type DeliveryStatus = "draft" | "published" | "expired";

export type OrderDelivery = {
  id: string;
  order_id: string;
  user_id: string;
  status: DeliveryStatus;
  published_at: string | null;
  expires_at: string | null;
  notified_ready_at: string | null;
  expiry_warned_7d_at: string | null;
  expiry_warned_1d_at: string | null;
  created_at: string;
  files?: OrderDeliverableFile[];
};

export type OrderDeliverableFile = {
  id: string;
  delivery_id: string;
  type: "image" | "video";
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  alt: string | null;
  sort_order: number;
  created_at: string;
};

export type NotificationSettings = {
  id: number;
  email_order_paid: boolean;
  email_delivery_ready: boolean;
  email_expiry_warning: boolean;
  email_contact_inquiry: boolean;
  reply_to_override: string | null;
  updated_at: string;
};

export type NotificationPreferences = {
  user_id: string;
  email_order_paid: boolean;
  email_delivery_ready: boolean;
  email_expiry_warning: boolean;
  updated_at: string;
};

export type InquiryStatus = "unread" | "read" | "archived";

export type ContactInquiry = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
  replies?: ContactReply[];
};

export type ContactReply = {
  id: string;
  inquiry_id: string;
  body: string;
  sent_by: string | null;
  email_sent: boolean;
  created_at: string;
};

export type SiteSettings = {
  id: number;
  studio_name: string;
  tagline: string;
  about_blurb: string;
  email: string;
  phone: string;
  address: string;
  instagram: string;
  twitter: string;
  last_webhook_at: string | null;
  announcement_popup_enabled: boolean;
};

export type ActiveAnnouncementPopup = {
  enabled: boolean;
  update: StudioUpdate | null;
};

export type OAuthProviderId = "google" | "github";

export type OAuthProviderSettings = {
  provider: OAuthProviderId;
  enabled: boolean;
  client_id: string | null;
  client_secret: string | null;
  updated_at: string;
};

/** Safe shape returned to login UI (no secrets). */
export type PublicOAuthProvider = {
  id: OAuthProviderId;
  enabled: boolean;
  configured: boolean;
};
