import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const payload = {
    email_order_paid: Boolean(body.email_order_paid),
    email_delivery_ready: Boolean(body.email_delivery_ready),
    email_expiry_warning: Boolean(body.email_expiry_warning),
    email_contact_inquiry: Boolean(body.email_contact_inquiry),
    reply_to_override: body.reply_to_override
      ? String(body.reply_to_override).trim() || null
      : null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await auth.supabase
    .from("notification_settings")
    .update(payload)
    .eq("id", 1)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update",
    entity: "notification_settings",
    entityId: "1",
    meta: payload,
  });

  return NextResponse.json({ settings: data });
}
