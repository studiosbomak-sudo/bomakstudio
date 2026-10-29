"use client";

import { PackageIcon } from "@phosphor-icons/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ServicesDemoNotice() {
  return (
    <Alert>
      <PackageIcon />
      <AlertTitle>Demo checkout</AlertTitle>
      <AlertDescription>
        Payments are simulated for now. Connect your Stripe account when you&apos;re ready to
        take live bookings.
      </AlertDescription>
    </Alert>
  );
}
