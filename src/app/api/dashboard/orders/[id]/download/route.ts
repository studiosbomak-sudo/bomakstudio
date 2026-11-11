import { NextResponse } from "next/server";
import { requireUser } from "@/lib/admin";
import {
  DELIVERABLES_BUCKET,
  isDeliveryAvailable,
  SIGNED_URL_TTL_SECONDS,
} from "@/lib/deliveries";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: orderId } = await context.params;
  const fileId = new URL(request.url).searchParams.get("file");
  if (!fileId) {
    return NextResponse.json({ error: "file required" }, { status: 400 });
  }

  const { data: order } = await auth.supabase
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { data: delivery } = await auth.supabase
    .from("order_deliveries")
    .select("id, status, expires_at")
    .eq("order_id", orderId)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!delivery || !isDeliveryAvailable(delivery)) {
    return NextResponse.json(
      { error: "Gallery is no longer available" },
      { status: 410 },
    );
  }

  const { data: file } = await auth.supabase
    .from("order_deliverable_files")
    .select("*")
    .eq("id", fileId)
    .eq("delivery_id", delivery.id)
    .maybeSingle();

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(DELIVERABLES_BUCKET)
    .createSignedUrl(file.storage_path, SIGNED_URL_TTL_SECONDS, {
      download: file.file_name,
    });

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message || "Could not create download link" },
      { status: 500 },
    );
  }

  return NextResponse.redirect(data.signedUrl);
}
