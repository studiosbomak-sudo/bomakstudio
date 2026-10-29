export function hasSupabaseEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function hasStripeEnv() {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  );
}

export type StripeMode = "live" | "demo" | "off";

/** Live keys replace demo mode as soon as they are both set. */
export function getStripeMode(): StripeMode {
  if (hasStripeEnv()) return "live";
  if (process.env.STRIPE_DEMO === "true") return "demo";
  return "off";
}
