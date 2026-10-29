"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { getFeaturedFaqs } from "@/lib/faq-content";

type FaqSectionProps = {
  /** Limit featured questions; defaults to full featured set */
  limit?: number;
  className?: string;
};

export function FaqSection({ limit, className = "" }: FaqSectionProps) {
  const items = getFeaturedFaqs().slice(0, limit ?? undefined);

  return (
    <section className={`border-y border-border bg-muted/25 ${className}`}>
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-4xl md:text-6xl">
              Common questions
            </h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              Quick answers on booking, timing, wardrobe, and delivery—so you can
              plan with confidence before we ever lift a camera.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/faq" />}
              variant="outline"
              className="mt-8"
            >
              View all FAQs
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </Reveal>

          <Reveal delay={0.08}>
            <FaqAccordion items={items} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
