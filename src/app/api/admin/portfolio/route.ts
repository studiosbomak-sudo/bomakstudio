import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { data, error } = await auth.supabase
    .from("portfolio_projects")
    .insert({
      title: body.title,
      slug: body.slug,
      cover_url: body.cover_url,
      category: body.category || "Portrait",
      excerpt: body.excerpt || null,
      body: body.body || null,
      published: Boolean(body.published),
      featured: Boolean(body.featured),
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "create",
    entity: "portfolio_projects",
    entityId: data.id,
  });

  return NextResponse.json({ id: data.id });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Missing project id" }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("portfolio_projects")
    .update({
      title: body.title,
      slug: body.slug,
      cover_url: body.cover_url,
      category: body.category || "Portrait",
      excerpt: body.excerpt || null,
      body: body.body || null,
      published: Boolean(body.published),
      featured: Boolean(body.featured),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update",
    entity: "portfolio_projects",
    entityId: id,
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
    return NextResponse.json({ error: "Missing project id" }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("portfolio_projects")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "delete",
    entity: "portfolio_projects",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
