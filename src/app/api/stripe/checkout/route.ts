import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { requireUser } from "@/lib/admin";
import { servicePackages } from "@/lib/mock/data";
import { getStripe } from "@/lib/stripe/client";
import { getStripeMode } from "@/lib/supabase/env";

const CHECKOUT_INTEGRATION_ID = "bomak_checkout_hvqplmnx";

export async function POST(request: Request) {
  try {
    const stripeMode = getStripeMode();
    if (stripeMode === "off") {
      return NextResponse.json(
        {
          error:
            "Stripe is not configured. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.",
        },
        { status: 503 },
      );
    }

    const auth = await requireUser();
    if (!auth.ok && stripeMode !== "demo") {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const packageId = String(body.packageId || "");
    if (!packageId) {
      return NextResponse.json({ error: "packageId required" }, { status: 400 });
    }

    const dbLookup = auth.ok
      ? await auth.supabase
          .from("service_packages")
          .select("*")
          .eq("id", packageId)
          .eq("active", true)
          .maybeSingle()
      : { data: null, error: null };
    const { data: dbPackage, error } = dbLookup;

    const mockPackage = servicePackages.find(
      (item) => item.id === packageId && item.active,
    );
    const pkg = dbPackage ?? (stripeMode === "demo" ? mockPackage : null);

    if (!pkg || (error && stripeMode !== "demo")) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    if (stripeMode === "demo") {
      const params = new URLSearchParams({ packageId: pkg.id });
      if (dbPackage && auth.ok) {
        const { data: order } = await auth.supabase
          .from("orders")
          .insert({
            user_id: auth.user.id,
            package_id: pkg.id,
            status: "pending",
            amount_cents: pkg.price_cents,
            currency: pkg.currency || "usd",
          })
          .select("id")
          .single();
        if (order?.id) params.set("orderId", order.id);
      }

      const origin =
        process.env.NEXT_PUBLIC_SITE_URL ||
        request.headers.get("origin") ||
        "http://localhost:3000";

      return NextResponse.json({
        url: `${origin}/checkout/demo?${params.toString()}`,
        demo: true,
      });
    }

    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const stripe = getStripe();

    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = pkg.stripe_price_id
      ? { price: pkg.stripe_price_id, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: pkg.currency || "usd",
            unit_amount: pkg.price_cents,
            product_data: {
              name: pkg.name,
              description: pkg.description,
            },
          },
        };

    const { data: order, error: orderError } = await auth.supabase
      .from("orders")
      .insert({
        user_id: auth.user.id,
        package_id: pkg.id,
        status: "pending",
        amount_cents: pkg.price_cents,
        currency: pkg.currency || "usd",
      })
      .select("id")
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: orderError?.message || "Could not create order" },
        { status: 500 },
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      integration_identifier: CHECKOUT_INTEGRATION_ID,
      customer_email: auth.user.email ?? undefined,
      line_items: [lineItem],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      metadata: {
        order_id: order.id,
        package_id: pkg.id,
        user_id: auth.user.id,
      },
    });

    await auth.supabase
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 500 },
    );
  }
}
