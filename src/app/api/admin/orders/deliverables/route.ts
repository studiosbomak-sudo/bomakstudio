import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import { DELIVERABLES_BUCKET } from "@/lib/deliveries";
import { createAdminClient } from "@/lib/supabase/server";

async function ensureDelivery(supabase: SupabaseClient, orderId: string) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, user_id")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError || !order) {
    return { error: "Order not found" as const, status: 404 as const };
  }

  const { data: existing } = await supabase
    .from("order_deliveries")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();

  if (existing) return { delivery: existing, order };

  const { data: created, error } = await supabase
    .from("order_deliveries")
    .insert({
      order_id: orderId,
      user_id: order.user_id,
      status: "draft",
    })
    .select("*")
    .single();

  if (error || !created) {
    return {
      error: error?.message || "Failed to create delivery",
      status: 400 as const,
    };
  }

  return { delivery: created, order };
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const orderId = String(body.order_id || "");
  const storagePath = String(body.storage_path || "").trim();
  const fileName = String(body.file_name || "").trim();
  const mimeType = String(body.mime_type || "").trim();
  const sizeBytes = Number(body.size_bytes || 0);
  const type = body.type === "video" ? "video" : "image";
  const alt = body.alt ? String(body.alt) : null;

  if (!orderId || !storagePath || !fileName || !mimeType) {
    return NextResponse.json({ error: "Missing file fields" }, { status: 400 });
  }

  if (!storagePath.startsWith(`${orderId}/`)) {
    return NextResponse.json({ error: "Invalid storage path" }, { status: 400 });
  }

  const ensured = await ensureDelivery(auth.supabase, orderId);
  if ("error" in ensured) {
    return NextResponse.json({ error: ensured.error }, { status: ensured.status });
  }

  const { data: maxRow } = await auth.supabase
    .from("order_deliverable_files")
    .select("sort_order")
    .eq("delivery_id", ensured.delivery.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const sortOrder = (maxRow?.sort_order ?? -1) + 1;

  const { data: file, error } = await auth.supabase
    .from("order_deliverable_files")
    .insert({
      delivery_id: ensured.delivery.id,
      type,
      storage_path: storagePath,
      file_name: fileName,
      mime_type: mimeType,
      size_bytes: Number.isFinite(sizeBytes) ? sizeBytes : 0,
      alt,
      sort_order: sortOrder,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "add_file",
    entity: "order_deliverables",
    entityId: orderId,
    meta: { file_id: file.id, type },
  });

  return NextResponse.json({ file, delivery: ensured.delivery });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const orderedIds = Array.isArray(body.ordered_ids)
    ? body.ordered_ids.map(String)
    : [];

  if (orderedIds.length === 0) {
    return NextResponse.json({ error: "ordered_ids required" }, { status: 400 });
  }

  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await auth.supabase
      .from("order_deliverable_files")
      .update({ sort_order: i })
      .eq("id", orderedIds[i]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const { data: file } = await auth.supabase
    .from("order_deliverable_files")
    .select("id, storage_path, delivery_id")
    .eq("id", id)
    .maybeSingle();

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const admin = createAdminClient();
  await admin.storage.from(DELIVERABLES_BUCKET).remove([file.storage_path]);

  const { error } = await auth.supabase
    .from("order_deliverable_files")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "delete_file",
    entity: "order_deliverables",
    entityId: file.delivery_id,
    meta: { file_id: id },
  });

  return NextResponse.json({ ok: true });
}
