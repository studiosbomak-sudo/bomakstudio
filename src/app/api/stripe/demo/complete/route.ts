import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getStripeMode } from "@/lib/supabase/env";

export async function POST(request: Request) {
  if (getStripeMode() !== "demo") {
    return NextResponse.json({ error: "Demo checkout is off" }, { status: 404 });
  }

  const form = await request.formData();
  const orderId = String(form.get("orderId") || "");
  const packageId = String(form.get("packageId") || "");

  if (orderId && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createAdminClient();
    await admin
      .from("orders")
      .update({
        status: "paid",
        stripe_session_id: `demo_${orderId}`,
      })
      .eq("id", orderId)
      .eq("status", "pending");
  }

  const success = new URL("/checkout/success", request.url);
  success.searchParams.set("demo", "1");
  if (packageId) success.searchParams.set("packageId", packageId);

  return NextResponse.redirect(success, 303);
}
