import { sendTransactionalEmail } from "@/lib/email";
import {
  DELIVERY_RETENTION_DAYS,
  orderGalleryUrl,
  siteOrigin,
} from "@/lib/deliveries";
import { createAdminClient } from "@/lib/supabase/server";
import type {
  NotificationPreferences,
  NotificationSettings,
} from "@/lib/types";

const defaultSettings: NotificationSettings = {
  id: 1,
  email_order_paid: true,
  email_delivery_ready: true,
  email_expiry_warning: true,
  email_contact_inquiry: true,
  reply_to_override: null,
  updated_at: new Date(0).toISOString(),
};

const defaultPrefs = (userId: string): NotificationPreferences => ({
  user_id: userId,
  email_order_paid: true,
  email_delivery_ready: true,
  email_expiry_warning: true,
  updated_at: new Date(0).toISOString(),
});

export async function getNotificationSettingsAdmin(): Promise<NotificationSettings> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("notification_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  return (data as NotificationSettings) ?? defaultSettings;
}

export async function getNotificationPreferencesAdmin(
  userId: string,
): Promise<NotificationPreferences> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("notification_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (data) return data as NotificationPreferences;

  await admin
    .from("notification_preferences")
    .upsert({ user_id: userId }, { onConflict: "user_id" });

  return defaultPrefs(userId);
}

async function studioReplyTo() {
  const admin = createAdminClient();
  const settings = await getNotificationSettingsAdmin();
  if (settings.reply_to_override?.trim()) return settings.reply_to_override.trim();

  const { data } = await admin
    .from("site_settings")
    .select("email")
    .eq("id", 1)
    .maybeSingle();
  return data?.email || undefined;
}

export async function notifyOrderPaid(input: {
  userId: string;
  email: string | null | undefined;
  packageName: string;
  orderId: string;
}) {
  if (!input.email) return { ok: false as const, skipped: "no_email" };

  const [settings, prefs] = await Promise.all([
    getNotificationSettingsAdmin(),
    getNotificationPreferencesAdmin(input.userId),
  ]);
  if (!settings.email_order_paid || !prefs.email_order_paid) {
    return { ok: false as const, skipped: "disabled" };
  }

  return sendTransactionalEmail({
    to: input.email,
    replyTo: await studioReplyTo(),
    subject: `Payment received — ${input.packageName}`,
    text: [
      `Thanks for booking with Bomak Studios.`,
      "",
      `We've received payment for ${input.packageName}.`,
      `Track your order and gallery here:`,
      orderGalleryUrl(input.orderId),
      "",
      `— Bomak Studios`,
    ].join("\n"),
  });
}

export async function notifyDeliveryReady(input: {
  userId: string;
  email: string | null | undefined;
  packageName: string;
  orderId: string;
  expiresAt: string;
}) {
  if (!input.email) return { ok: false as const, skipped: "no_email" };

  const [settings, prefs] = await Promise.all([
    getNotificationSettingsAdmin(),
    getNotificationPreferencesAdmin(input.userId),
  ]);
  if (!settings.email_delivery_ready || !prefs.email_delivery_ready) {
    return { ok: false as const, skipped: "disabled" };
  }

  const until = new Date(input.expiresAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return sendTransactionalEmail({
    to: input.email,
    replyTo: await studioReplyTo(),
    subject: `Your gallery is ready — ${input.packageName}`,
    text: [
      `Your private gallery for ${input.packageName} is ready.`,
      "",
      `View and download (images + video):`,
      orderGalleryUrl(input.orderId),
      "",
      `This gallery stays online for ${DELIVERY_RETENTION_DAYS} days (until ${until}).`,
      `Download what you need before it expires.`,
      "",
      `— Bomak Studios`,
    ].join("\n"),
  });
}

export async function notifyExpiryWarning(input: {
  userId: string;
  email: string | null | undefined;
  packageName: string;
  orderId: string;
  expiresAt: string;
  daysLeft: number;
}) {
  if (!input.email) return { ok: false as const, skipped: "no_email" };

  const [settings, prefs] = await Promise.all([
    getNotificationSettingsAdmin(),
    getNotificationPreferencesAdmin(input.userId),
  ]);
  if (!settings.email_expiry_warning || !prefs.email_expiry_warning) {
    return { ok: false as const, skipped: "disabled" };
  }

  const until = new Date(input.expiresAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return sendTransactionalEmail({
    to: input.email,
    replyTo: await studioReplyTo(),
    subject: `Gallery expires in ${input.daysLeft} day${input.daysLeft === 1 ? "" : "s"}`,
    text: [
      `A reminder from Bomak Studios:`,
      "",
      `Your gallery for ${input.packageName} expires on ${until} (${input.daysLeft} day${input.daysLeft === 1 ? "" : "s"} left).`,
      `Download your files here:`,
      orderGalleryUrl(input.orderId),
      "",
      `After expiry, files are removed and cannot be recovered from the dashboard.`,
      "",
      `— Bomak Studios`,
      `(Manage email alerts: ${siteOrigin()}/dashboard/profile)`,
    ].join("\n"),
  });
}

export async function shouldNotifyContactInquiry() {
  const settings = await getNotificationSettingsAdmin();
  return settings.email_contact_inquiry;
}
