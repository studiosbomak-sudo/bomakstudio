export const DELIVERY_RETENTION_DAYS = 60;
export const DELIVERY_WARN_DAYS_7 = 7;
export const DELIVERY_WARN_DAYS_1 = 1;
export const DELIVERABLES_BUCKET = "deliverables";
export const SIGNED_URL_TTL_SECONDS = 300;

export function deliveryExpiresAt(from = new Date()): Date {
  const expires = new Date(from);
  expires.setUTCDate(expires.getUTCDate() + DELIVERY_RETENTION_DAYS);
  return expires;
}

export function siteOrigin() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function orderGalleryUrl(orderId: string) {
  return `${siteOrigin()}/dashboard/orders/${orderId}`;
}

export function isDeliveryAvailable(delivery: {
  status: string;
  expires_at: string | null;
}) {
  if (delivery.status !== "published" || !delivery.expires_at) return false;
  return new Date(delivery.expires_at).getTime() > Date.now();
}

export function daysUntilExpiry(expiresAt: string | null) {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
