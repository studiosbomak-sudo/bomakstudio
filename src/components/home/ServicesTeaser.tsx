"use client";

import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/mock/data";
import type { ServicePackage } from "@/lib/types";

export function ServicesTeaser({ packages }: { packages: ServicePackage[] }) {
  return (
    <section className="ink-panel">
      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="text-ink-muted text-xs tracking-[0.25em] uppercase">
              Pricing plans
            </p>
            <h2 className="font-display text-4xl text-foreground md:text-6xl dark:text-hero-ink">
              Clear packages for portraits and events
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {packages.map((pkg, i) => (
            <Reveal key={pkg.id} delay={i * 0.08} className="h-full">
              <TiltCard className="h-full" intensity={7}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-border bg-white/85 p-6 shadow-[0_12px_40px_rgba(0,120,180,0.08)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(0,167,242,0.16)] dark:border-white/15 dark:bg-black/20 dark:shadow-none">
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-white opacity-0 translate-y-1 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View
                    <ArrowUpRightIcon className="size-3" weight="bold" />
                  </span>
                  <p className="text-ink-muted text-xs uppercase tracking-[0.2em]">
                    Portraits & events
                  </p>
                  <h3 className="mt-3 font-display text-2xl text-foreground dark:text-hero-ink">
                    {pkg.name}
                  </h3>
                  <p className="text-ink-soft mt-2 text-sm">{pkg.description}</p>
                  <p className="mt-6 font-display text-4xl text-primary">
                    {formatPrice(pkg.price_cents, pkg.currency)}
                  </p>
                  <ul className="text-ink-soft mt-6 space-y-3 text-sm">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    nativeButton={false}
                    render={<Link href="/services" />}
                    className="mt-8 w-full"
                  >
                    Book this
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
