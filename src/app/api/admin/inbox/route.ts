import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { logAdminAction } from "@/lib/audit";
import { sendTransactionalEmail } from "@/lib/email";
import type { InquiryStatus } from "@/lib/types";

const STATUSES = new Set<InquiryStatus>(["unread", "read", "archived"]);

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const status = body.status as InquiryStatus;

  if (!id || !STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid inquiry update" }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("contact_inquiries")
    .update({ status })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "update_status",
    entity: "contact_inquiries",
    entityId: id,
    meta: { status },
  });

  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const inquiryId = String(body.inquiryId || "");
  const replyBody = String(body.body || "").trim();

  if (!inquiryId || !replyBody) {
    return NextResponse.json({ error: "Reply body is required" }, { status: 400 });
  }

  const { data: inquiry, error: inquiryError } = await auth.supabase
    .from("contact_inquiries")
    .select("*")
    .eq("id", inquiryId)
    .maybeSingle();

  if (inquiryError || !inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  const { data: settings } = await auth.supabase
    .from("site_settings")
    .select("studio_name, email")
    .eq("id", 1)
    .maybeSingle();

  const emailResult = await sendTransactionalEmail({
    to: inquiry.email,
    subject: `Re: your message to ${settings?.studio_name ?? "Bomak Studios"}`,
    replyTo: settings?.email || undefined,
    text: [
      `Hi ${inquiry.name},`,
      "",
      replyBody,
      "",
      `— ${settings?.studio_name ?? "Bomak Studios"}`,
    ].join("\n"),
  });

  const { data: reply, error } = await auth.supabase
    .from("contact_replies")
    .insert({
      inquiry_id: inquiryId,
      body: replyBody,
      sent_by: auth.user.id,
      email_sent: emailResult.ok,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (inquiry.status === "unread") {
    await auth.supabase
      .from("contact_inquiries")
      .update({ status: "read" })
      .eq("id", inquiryId);
  }

  await logAdminAction(auth.supabase, {
    actorId: auth.user.id,
    action: "reply",
    entity: "contact_inquiries",
    entityId: inquiryId,
    meta: { replyId: reply.id, emailSent: emailResult.ok },
  });

  return NextResponse.json({
    id: reply.id,
    emailSent: emailResult.ok,
    emailError: emailResult.ok ? null : emailResult.error,
  });
}
