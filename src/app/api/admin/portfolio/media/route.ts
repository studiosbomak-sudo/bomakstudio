import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const projectId = String(body.project_id || "");
  const url = String(body.url || "").trim();
  const alt = body.alt ? String(body.alt) : null;

  if (!projectId || !url) {
    return NextResponse.json(
      { error: "project_id and url are required" },
      { status: 400 },
    );
  }

  const { data: existing } = await auth.supabase
    .from("media_assets")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const sortOrder = (existing?.[0]?.sort_order ?? -1) + 1;

  const { data, error } = await auth.supabase
    .from("media_assets")
    .insert({
      project_id: projectId,
      type: "image",
      url,
      alt,
      sort_order: sortOrder,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "create",
    entity: "media_assets",
    entityId: data.id,
    meta: { project_id: projectId },
  });

  return NextResponse.json({ id: data.id });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const orderedIds = Array.isArray(body.ordered_ids)
    ? body.ordered_ids.map((id: unknown) => String(id))
    : null;
  const projectId = body.project_id ? String(body.project_id) : null;

  if (!projectId || !orderedIds || orderedIds.length === 0) {
    return NextResponse.json(
      { error: "project_id and ordered_ids are required" },
      { status: 400 },
    );
  }

  const updates = orderedIds.map((id: string, index: number) =>
    auth.supabase
      .from("media_assets")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("project_id", projectId),
  );

  const results = await Promise.all(updates);
  const failed = results.find((result) => result.error);
  if (failed?.error) {
    return NextResponse.json({ error: failed.error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "reorder",
    entity: "media_assets",
    entityId: projectId,
    meta: { count: orderedIds.length },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing media id" }, { status: 400 });
  }

  const { error } = await auth.supabase.from("media_assets").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "delete",
    entity: "media_assets",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
