import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Checkout cancelled" };

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-32 text-center md:px-8">
      <h1 className="font-display text-5xl">Checkout cancelled</h1>
      <p className="mt-4 text-muted-foreground">No charge was made. You can try again anytime.</p>
      <Button
        nativeButton={false}
        render={<Link href="/services" />}
        size="lg"
        className="mt-8"
      >
        Back to services
      </Button>
    </div>
  );
}
