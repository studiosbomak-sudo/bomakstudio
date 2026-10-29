import { Reveal } from "@/components/motion/Reveal";
import { OrderButton } from "@/components/services/OrderButton";
import { ServicesDemoNotice } from "@/components/services/ServicesDemoNotice";
import { ServicesPackageFeatures } from "@/components/services/ServicesPackageFeatures";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/mock/data";
import { getServicePackages } from "@/lib/content";
import { getStripeMode } from "@/lib/supabase/env";

export const metadata = {
  title: "Services",
};

export default async function ServicesPage() {
  const packages = await getServicePackages();
  const demo = getStripeMode() === "demo";

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Book</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl">Services</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          {demo
            ? "Choose a package and walk through demo checkout. No card is charged until Stripe is connected."
            : "Choose a package and checkout securely with Stripe. Custom quotes available on request."}
        </p>
      </Reveal>

      {demo && (
        <Reveal delay={0.05} className="mt-8 max-w-2xl">
          <ServicesDemoNotice />
        </Reveal>
      )}

      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        {packages.map((pkg, i) => (
          <Reveal key={pkg.id} delay={i * 0.08} className="h-full">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="font-display text-3xl">{pkg.name}</CardTitle>
                <CardDescription>{pkg.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-6">
                <ServicesPackageFeatures features={pkg.features} />
                <p className="mt-auto font-display text-4xl text-primary">
                  {formatPrice(pkg.price_cents, pkg.currency)}
                </p>
              </CardContent>
              <CardFooter>
                <OrderButton packageId={pkg.id} demo={demo} />
              </CardFooter>
            </Card>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
