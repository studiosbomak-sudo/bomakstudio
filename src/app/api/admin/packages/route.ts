import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getStripe } from "@/lib/stripe/client";
import { getStripeMode, hasStripeEnv } from "@/lib/supabase/env";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  let stripePriceId: string | null = null;

  if (body.sync_stripe && getStripeMode() === "demo") {
    body.sync_stripe = false;
  }

  if (body.sync_stripe) {
    if (!hasStripeEnv()) {
      return NextResponse.json(
        { error: "Stripe env vars missing; uncheck sync or add keys." },
        { status: 503 },
      );
    }
    const stripe = getStripe();
    const product = await stripe.products.create({
      name: body.name,
      description: body.description,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: body.price_cents,
      currency: body.currency || "usd",
    });
    stripePriceId = price.id;
  }

  const { data, error } = await auth.supabase
    .from("service_packages")
    .insert({
      name: body.name,
      description: body.description || "",
      price_cents: body.price_cents,
      currency: body.currency || "usd",
      features: body.features || [],
      active: body.active !== false,
      stripe_price_id: stripePriceId,
    })
    .select("id, stripe_price_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    id: data.id,
    stripe_price_id: data.stripe_price_id,
    demo: getStripeMode() === "demo",
  });
}
