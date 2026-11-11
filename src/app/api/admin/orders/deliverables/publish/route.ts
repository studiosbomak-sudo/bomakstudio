import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import { deliveryExpiresAt } from "@/lib/deliveries";
import { notifyDeliveryReady } from "@/lib/notifications";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const orderId = String(body.order_id || "");
  const action = body.action === "unpublish" ? "unpublish" : "publish";

  if (!orderId) {
    return NextResponse.json({ error: "order_id required" }, { status: 400 });
  }

  const { data: order } = await auth.supabase
    .from("orders")
    .select("id, user_id, package:service_packages(name), profile:profiles(email)")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { data: delivery } = await auth.supabase
    .from("order_deliveries")
    .select("*, files:order_deliverable_files(id)")
    .eq("order_id", orderId)
    .maybeSingle();

  if (!delivery) {
    return NextResponse.json(
      { error: "Upload files before publishing" },
      { status: 400 },
    );
  }

  if (action === "unpublish") {
    const { data: updated, error } = await auth.supabase
      .from("order_deliveries")
      .update({
        status: "draft",
        published_at: null,
        expires_at: null,
        expiry_warned_7d_at: null,
        expiry_warned_1d_at: null,
      })
      .eq("id", delivery.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await logAdminAction(auth.supabase, {
      actorId: auth.user.id,
      action: "unpublish",
      entity: "order_deliveries",
      entityId: delivery.id,
      meta: { order_id: orderId },
    });

    return NextResponse.json({ delivery: updated });
  }

  const fileCount = Array.isArray(delivery.files) ? delivery.files.length : 0;
  if (fileCount === 0) {
    return NextResponse.json(
      { error: "Add at least one file before publishing" },
      { status: 400 },
    );
  }

  const publishedAt = new Date();
  const expiresAt = deliveryExpiresAt(publishedAt);

  const { data: updated, error } = await auth.supabase
    .from("order_deliveries")
    .update({
      status: "published",
      published_at: publishedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      expiry_warned_7d_at: null,
      expiry_warned_1d_at: null,
      notified_ready_at: new Date().toISOString(),
    })
    .eq("id", delivery.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const packageName = Array.isArray(order.package)
    ? order.package[0]?.name
    : (order.package as { name?: string } | null)?.name;
  const email = Array.isArray(order.profile)
    ? order.profile[0]?.email
    : (order.profile as { email?: string } | null)?.email;

  await notifyDeliveryReady({
    userId: order.user_id,
    email,
    packageName: packageName || "your session",
    orderId,
    expiresAt: expiresAt.toISOString(),
  });

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "publish",
    entity: "order_deliveries",
    entityId: delivery.id,
    meta: { order_id: orderId, expires_at: expiresAt.toISOString() },
  });

  return NextResponse.json({ delivery: updated });
}
