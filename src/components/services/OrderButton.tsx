"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCardIcon, SpinnerIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function OrderButton({
  packageId,
  demo = false,
}: {
  packageId: string;
  demo?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleOrder() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push(`/login?next=/services`);
          return;
        }
        throw new Error(data.error || "Unable to start checkout");
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error("No checkout URL returned");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button type="button" onClick={handleOrder} disabled={loading} size="lg" className="w-full">
      {loading ? (
        <SpinnerIcon data-icon="inline-start" className="animate-spin" />
      ) : (
        <CreditCardIcon data-icon="inline-start" />
      )}
      {loading ? "Redirecting…" : demo ? "Continue demo checkout" : "Order with Stripe"}
    </Button>
  );
}
