import { NextResponse } from "next/server";
import { sendTransactionalEmail } from "@/lib/email";
import { shouldNotifyContactInquiry } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export async function POST(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Contact form is unavailable until Supabase is configured." },
      { status: 503 },
    );
  }

  const body = await request.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_inquiries")
    .insert({ name, email, message })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const notify = await shouldNotifyContactInquiry().catch(() => true);

  if (notify) {
    const { data: settings } = await supabase
      .from("site_settings")
      .select("email, studio_name")
      .eq("id", 1)
      .maybeSingle();

    const studioEmail = settings?.email;
    if (studioEmail) {
      await sendTransactionalEmail({
        to: studioEmail,
        subject: `New inquiry from ${name}`,
        replyTo: email,
        text: [
          `New contact form message for ${settings?.studio_name ?? "Bomak Studios"}`,
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          "",
          message,
        ].join("\n"),
      });
    }
  }

  return NextResponse.json({ id: data.id });
}
