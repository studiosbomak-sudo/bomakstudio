import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import type { UserRole } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, role, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const users = data ?? [];
  return NextResponse.json({
    users,
    counts: {
      all: users.length,
      clients: users.filter((user) => user.role === "client").length,
      admins: users.filter((user) => user.role === "admin").length,
    },
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const role = body.role as UserRole;
  if (!id || (role !== "admin" && role !== "client")) {
    return NextResponse.json({ error: "id and role required" }, { status: 400 });
  }

  if (id === auth.user.id && role !== "admin") {
    return NextResponse.json(
      { error: "You cannot remove your own admin role" },
      { status: 400 },
    );
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ role })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update_role",
    entity: "profiles",
    entityId: id,
    meta: { role },
  });

  return NextResponse.json({ ok: true });
}
