import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, servicePackages } from "@/lib/mock/data";
import { getServicePackage } from "@/lib/content";
import { getStripeMode } from "@/lib/supabase/env";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Demo checkout" };

export default async function DemoCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ packageId?: string; orderId?: string }>;
}) {
  if (getStripeMode() !== "demo") {
    notFound();
  }

  const { packageId, orderId } = await searchParams;
  const pkg =
    (packageId ? await getServicePackage(packageId) : null) ??
    servicePackages.find((item) => item.id === packageId && item.active);

  if (!pkg) notFound();

  return (
    <div className="mx-auto max-w-xl px-5 py-28 md:px-8 md:py-36">
      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Demo checkout</p>
      <h1 className="mt-3 font-display text-5xl">Review your session</h1>
      <p className="mt-4 text-muted-foreground">
        This is a local stand-in for Stripe. No card is collected and nothing is
        charged. A real Stripe account will replace this at the end of the project.
      </p>

      <Card className="mt-10">
        <CardHeader>
          <CardTitle className="font-display text-3xl">{pkg.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{pkg.description}</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="font-display text-4xl text-primary">
            {formatPrice(pkg.price_cents, pkg.currency)}
          </p>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Test card used later with Stripe
          </p>
          <p className="text-sm">4242 4242 4242 4242</p>
          <p className="text-xs text-muted-foreground">Any future expiry, any CVC, any postal code.</p>
        </CardContent>
      </Card>

      <form action="/api/stripe/demo/complete" method="post" className="mt-8 flex flex-col gap-3">
        <input type="hidden" name="packageId" value={pkg.id} />
        {orderId ? <input type="hidden" name="orderId" value={orderId} /> : null}
        <Button type="submit" size="lg" className="w-full">
          Complete demo payment
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/checkout/cancel" />}
          variant="outline"
          size="lg"
          className="w-full"
        >
          Cancel
        </Button>
      </form>
    </div>
  );
}
