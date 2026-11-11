import { NextResponse } from "next/server";
import { notifyOrderPaid } from "@/lib/notifications";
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
    const { data: paid } = await admin
      .from("orders")
      .update({
        status: "paid",
        stripe_session_id: `demo_${orderId}`,
      })
      .eq("id", orderId)
      .eq("status", "pending")
      .select(
        "id, user_id, package:service_packages(name), profile:profiles(email)",
      )
      .maybeSingle();

    if (paid) {
      const packageName = Array.isArray(paid.package)
        ? paid.package[0]?.name
        : (paid.package as { name?: string } | null)?.name;
      const email = Array.isArray(paid.profile)
        ? paid.profile[0]?.email
        : (paid.profile as { email?: string } | null)?.email;

      await notifyOrderPaid({
        userId: paid.user_id,
        email,
        packageName: packageName || "your session",
        orderId: paid.id,
      });
    }
  }

  const success = new URL("/checkout/success", request.url);
  success.searchParams.set("demo", "1");
  if (packageId) success.searchParams.set("packageId", packageId);

  return NextResponse.redirect(success, 303);
}
