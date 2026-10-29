import { AdminPackageForm } from "@/components/admin/AdminPackageForm";
import { formatPrice } from "@/lib/mock/data";
import { getServicePackages } from "@/lib/content";
import { getStripeMode } from "@/lib/supabase/env";

export const metadata = { title: "Admin · Packages" };

export default async function AdminPackagesPage() {
  const packages = await getServicePackages();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Commerce
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Service packages
        </h1>
        <p className="mt-3 text-muted-foreground">
          Create packages and optionally sync Stripe prices via server actions.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <AdminPackageForm demo={getStripeMode() === "demo"} />
        <div className="space-y-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-xl border border-border bg-card p-4 transition hover:border-primary/40"
            >
              <div className="flex justify-between gap-3">
                <p className="font-medium text-foreground">{pkg.name}</p>
                <p className="font-display text-lg text-primary">
                  {formatPrice(pkg.price_cents, pkg.currency)}
                </p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Stripe price: {pkg.stripe_price_id ?? "not linked"}
              </p>
            </div>
          ))}
          {packages.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No packages yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
