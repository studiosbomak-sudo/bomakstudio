import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    enabled: Boolean(
      (data as { announcement_popup_enabled?: boolean } | null)
        ?.announcement_popup_enabled,
    ),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const enabled = Boolean(body.enabled);

  const { error } = await auth.supabase
    .from("site_settings")
    .update({ announcement_popup_enabled: enabled })
    .eq("id", 1);

  if (error) {
    const hint = error.message.includes("announcement_popup_enabled")
      ? " Run supabase/migrations/20261211120000_announcement_popup.sql in the Supabase SQL editor first."
      : "";
    return NextResponse.json(
      { error: `${error.message}.${hint}` },
      { status: 400 },
    );
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: enabled ? "announcement_popup_enabled" : "announcement_popup_disabled",
    entity: "site_settings",
    entityId: "1",
    meta: { enabled },
  });

  return NextResponse.json({ ok: true, enabled });
}
