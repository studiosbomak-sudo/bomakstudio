import { NextResponse } from "next/server";
import { requireUser } from "@/lib/admin";

export async function PATCH(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { error } = await auth.supabase
    .from("profiles")
    .update({ full_name: body.full_name })
    .eq("id", auth.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
