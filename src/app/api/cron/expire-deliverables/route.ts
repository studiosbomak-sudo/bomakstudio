import { NextResponse } from "next/server";
import {
  DELIVERABLES_BUCKET,
  DELIVERY_WARN_DAYS_1,
  DELIVERY_WARN_DAYS_7,
} from "@/lib/deliveries";
import { notifyExpiryWarning } from "@/lib/notifications";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 300;

function authorizeCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

function daysBetween(from: Date, to: Date) {
  return (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
}

export async function GET(request: Request) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date();

  const { data: published, error } = await admin
    .from("order_deliveries")
    .select(
      "*, files:order_deliverable_files(id, storage_path), order:orders(id, package:service_packages(name), profile:profiles(email))",
    )
    .eq("status", "published")
    .not("expires_at", "is", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let warned7 = 0;
  let warned1 = 0;
  let expired = 0;

  for (const delivery of published ?? []) {
    const expiresAt = delivery.expires_at
      ? new Date(delivery.expires_at)
      : null;
    if (!expiresAt) continue;

    const order = Array.isArray(delivery.order)
      ? delivery.order[0]
      : delivery.order;
    const packageRel = order?.package;
    const packageName = Array.isArray(packageRel)
      ? packageRel[0]?.name
      : packageRel?.name;
    const profileRel = order?.profile;
    const email = Array.isArray(profileRel)
      ? profileRel[0]?.email
      : profileRel?.email;

    const daysLeft = daysBetween(now, expiresAt);

    if (daysLeft <= 0) {
      const files = Array.isArray(delivery.files) ? delivery.files : [];
      const paths = files
        .map((f: { storage_path?: string }) => f.storage_path)
        .filter(Boolean) as string[];

      if (paths.length > 0) {
        await admin.storage.from(DELIVERABLES_BUCKET).remove(paths);
      }

      // Also clear any leftover objects under the order prefix
      const orderPrefix = `${delivery.order_id}/`;
      const { data: listed } = await admin.storage
        .from(DELIVERABLES_BUCKET)
        .list(delivery.order_id, { limit: 1000 });
      if (listed?.length) {
        await admin.storage
          .from(DELIVERABLES_BUCKET)
          .remove(listed.map((obj) => `${orderPrefix}${obj.name}`));
      }

      await admin
        .from("order_deliverable_files")
        .delete()
        .eq("delivery_id", delivery.id);

      await admin
        .from("order_deliveries")
        .update({ status: "expired" })
        .eq("id", delivery.id);

      expired += 1;
      continue;
    }

    if (
      daysLeft <= DELIVERY_WARN_DAYS_1 &&
      !delivery.expiry_warned_1d_at
    ) {
      await notifyExpiryWarning({
        userId: delivery.user_id,
        email,
        packageName: packageName || "your session",
        orderId: delivery.order_id,
        expiresAt: delivery.expires_at,
        daysLeft: Math.max(1, Math.ceil(daysLeft)),
      });
      await admin
        .from("order_deliveries")
        .update({ expiry_warned_1d_at: now.toISOString() })
        .eq("id", delivery.id);
      warned1 += 1;
    } else if (
      daysLeft <= DELIVERY_WARN_DAYS_7 &&
      !delivery.expiry_warned_7d_at
    ) {
      await notifyExpiryWarning({
        userId: delivery.user_id,
        email,
        packageName: packageName || "your session",
        orderId: delivery.order_id,
        expiresAt: delivery.expires_at,
        daysLeft: Math.max(1, Math.ceil(daysLeft)),
      });
      await admin
        .from("order_deliveries")
        .update({ expiry_warned_7d_at: now.toISOString() })
        .eq("id", delivery.id);
      warned7 += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    checked: published?.length ?? 0,
    warned7,
    warned1,
    expired,
  });
}
