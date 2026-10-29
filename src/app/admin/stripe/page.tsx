import { getStripeMode, hasStripeEnv } from "@/lib/supabase/env";
import { getSiteSettings } from "@/lib/content";
import { formatDateTime } from "@/lib/format-date";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Admin · Stripe" };

export default async function AdminStripePage() {
  const settings = await getSiteSettings();
  const mode = getStripeMode();
  const configured = hasStripeEnv();
  const publishable = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Commerce
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Stripe connection
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          {mode === "demo"
            ? "Demo checkout is on. Clients can place a sample order without a card charge. Add live Stripe keys at the end of the project and this panel switches to the real account."
            : "Secrets stay in Vercel / local environment variables. Use this panel to verify connectivity — never paste secret keys into the database."}
        </p>
      </div>

      <div className="space-y-1 rounded-xl border border-border bg-card p-5 sm:p-6">
        <Row
          label="Mode"
          value={mode === "live" ? "Live keys" : mode === "demo" ? "Demo" : "Not configured"}
          ok={mode !== "off"}
        />
        <Row
          label="Publishable key"
          value={
            publishable
              ? `${publishable.slice(0, 12)}…${publishable.slice(-4)}`
              : mode === "demo"
                ? "Added when Stripe is connected"
                : "Not set"
          }
          ok={Boolean(publishable) || mode === "demo"}
        />
        <Row
          label="Secret key"
          value={
            configured
              ? "Present in environment"
              : mode === "demo"
                ? "Added when Stripe is connected"
                : "Missing STRIPE_SECRET_KEY"
          }
          ok={configured || mode === "demo"}
        />
        <Row
          label="Webhook secret"
          value={
            process.env.STRIPE_WEBHOOK_SECRET
              ? "Present in environment"
              : mode === "demo"
                ? "Required once live checkout is on"
                : "Missing STRIPE_WEBHOOK_SECRET"
          }
          ok={Boolean(process.env.STRIPE_WEBHOOK_SECRET) || mode === "demo"}
        />
        <Row
          label="Last webhook received"
          value={
            settings.last_webhook_at
              ? formatDateTime(settings.last_webhook_at)
              : "None yet"
          }
          ok={Boolean(settings.last_webhook_at)}
          last
        />
      </div>

      <ol className="list-decimal space-y-2 rounded-xl border border-dashed border-border bg-muted/20 px-8 py-5 pl-10 text-sm text-muted-foreground">
        <li>Add Stripe keys to `.env.local` or Vercel project env.</li>
        <li>
          Point Stripe webhook to{" "}
          <code className="text-primary">/api/stripe/webhook</code> for{" "}
          <code>checkout.session.completed</code>.
        </li>
        <li>Create packages under Admin → Packages with “Create Stripe product/price”.</li>
      </ol>
    </div>
  );
}

function Row({
  label,
  value,
  ok,
  last,
}: {
  label: string;
  value: string;
  ok: boolean;
  last?: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 py-3 ${
        last ? "" : "border-b border-border/60"
      }`}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <p className="text-sm text-foreground">{value}</p>
        <Badge variant={ok ? "default" : "secondary"}>{ok ? "OK" : "Check"}</Badge>
      </div>
    </div>
  );
}
