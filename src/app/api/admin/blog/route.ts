import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const published = Boolean(body.published);

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .insert({
      title: body.title,
      slug: body.slug,
      cover_url: body.cover_url || null,
      excerpt: body.excerpt || null,
      content: body.content || "",
      published,
      published_at: published ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data.id });
}
