import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import type { PageContentKey } from "@/lib/cms/types";

const KEYS = new Set<PageContentKey>(["homepage", "header", "about", "faq"]);

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const key = body.key as PageContentKey;
  const content = body.content;

  if (!KEYS.has(key)) {
    return NextResponse.json({ error: "Invalid page key" }, { status: 400 });
  }

  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return NextResponse.json({ error: "Invalid content payload" }, { status: 400 });
  }

  const { error } = await auth.supabase.from("page_content").upsert(
    {
      key,
      content,
      updated_at: new Date().toISOString(),
      updated_by: auth.user.id,
    },
    { onConflict: "key" },
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update",
    entity: "page_content",
    entityId: key,
  });

  return NextResponse.json({ ok: true });
}
