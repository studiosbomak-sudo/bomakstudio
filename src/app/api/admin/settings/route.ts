import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { error } = await auth.supabase
    .from("site_settings")
    .update({
      studio_name: body.studio_name,
      tagline: body.tagline,
      about_blurb: body.about_blurb,
      email: body.email,
      phone: body.phone,
      address: body.address,
      instagram: body.instagram,
      twitter: body.twitter,
    })
    .eq("id", 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
