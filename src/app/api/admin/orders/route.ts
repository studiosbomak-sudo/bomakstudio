import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import type { OrderStatus } from "@/lib/types";

const STATUSES = new Set<OrderStatus>([
  "pending",
  "paid",
  "cancelled",
  "refunded",
]);

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const status = body.status as OrderStatus;

  if (!id || !STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("orders")
    .update({ status })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update_status",
    entity: "orders",
    entityId: id,
    meta: { status },
  });

  return NextResponse.json({ ok: true });
}
