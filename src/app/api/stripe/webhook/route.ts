import { NextResponse } from "next/server";
import { notifyOrderPaid } from "@/lib/notifications";
import { getStripe } from "@/lib/stripe/client";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripe();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  const payload = await request.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid signature" },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    if (session.payment_status !== "unpaid") {
      const orderId = session.metadata?.order_id;
      let paidOrderId = orderId ?? null;

      if (orderId) {
        await admin
          .from("orders")
          .update({
            status: "paid",
            stripe_session_id: session.id,
          })
          .eq("id", orderId);
      } else if (session.id) {
        const { data: matched } = await admin
          .from("orders")
          .update({ status: "paid" })
          .eq("stripe_session_id", session.id)
          .select("id")
          .maybeSingle();
        paidOrderId = matched?.id ?? null;
      }

      if (paidOrderId) {
        const { data: order } = await admin
          .from("orders")
          .select(
            "id, user_id, package:service_packages(name), profile:profiles(email)",
          )
          .eq("id", paidOrderId)
          .maybeSingle();

        if (order) {
          const packageName = Array.isArray(order.package)
            ? order.package[0]?.name
            : (order.package as { name?: string } | null)?.name;
          const email = Array.isArray(order.profile)
            ? order.profile[0]?.email
            : (order.profile as { email?: string } | null)?.email;

          await notifyOrderPaid({
            userId: order.user_id,
            email,
            packageName: packageName || "your session",
            orderId: order.id,
          });
        }
      }
    }

    await admin
      .from("site_settings")
      .update({ last_webhook_at: new Date().toISOString() })
      .eq("id", 1);
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      await admin.from("orders").update({ status: "cancelled" }).eq("id", orderId);
    }
  }

  return NextResponse.json({ received: true });
}
