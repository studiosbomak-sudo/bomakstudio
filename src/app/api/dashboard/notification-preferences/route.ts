import { NextResponse } from "next/server";
import { requireUser } from "@/lib/admin";

export async function PATCH(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const payload = {
    user_id: auth.user.id,
    email_order_paid: Boolean(body.email_order_paid),
    email_delivery_ready: Boolean(body.email_delivery_ready),
    email_expiry_warning: Boolean(body.email_expiry_warning),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await auth.supabase
    .from("notification_preferences")
    .upsert(payload, { onConflict: "user_id" })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ preferences: data });
}
