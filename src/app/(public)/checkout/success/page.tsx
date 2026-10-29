import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payment successful" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; demo?: string }>;
}) {
  const { session_id, demo } = await searchParams;
  const isDemo = demo === "1";

  return (
    <div className="mx-auto max-w-2xl px-5 py-32 text-center md:px-8">
      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Checkout</p>
      <h1 className="mt-3 font-display text-5xl">You&apos;re booked in spirit.</h1>
      <p className="mt-4 text-muted-foreground">
        {isDemo
          ? "Demo payment recorded. No card was charged. Stripe will be connected at the end of the project."
          : `Payment received${session_id ? ` (session ${session_id.slice(0, 12)}…)` : ""}. We will follow up by email with next steps.`}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button nativeButton={false} render={<Link href="/dashboard/orders" />} size="lg">
          View orders
        </Button>
        <Button nativeButton={false} render={<Link href="/" />} variant="outline" size="lg">
          Home
        </Button>
      </div>
    </div>
  );
}
