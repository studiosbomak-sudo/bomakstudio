"use client";

import { useEffect, useState } from "react";
import {
  CaretLeftIcon,
  CaretRightIcon,
  QuotesIcon,
  StarIcon,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import type { HomepageContent } from "@/lib/cms/types";

type TestimonialsProps = {
  content: HomepageContent["testimonials"];
};

export function Testimonials({ content }: TestimonialsProps) {
  const items = content.items;
  const [index, setIndex] = useState(0);
  const active = items[index] ?? items[0];

  useEffect(() => {
    if (items.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setIndex((value) => (value + 1) % items.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [items.length]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
          What my clients say
        </p>
        <h2 className="mt-3 font-display text-4xl md:text-6xl">Testimonials</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Badge variant="secondary" className="gap-1">
            <StarIcon weight="fill" />
            {content.rating}
          </Badge>
          <p className="text-muted-foreground">{content.basedOn}</p>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-12 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#e8f6fc] via-white to-[#d7f1ff] px-6 py-10 text-foreground shadow-[0_30px_80px_rgba(0,120,180,0.12)] ring-1 ring-primary/15 md:px-12 md:py-14 dark:from-[#0d1520] dark:via-[#101821] dark:to-[#0a1018] dark:text-hero-ink dark:ring-white/10">
          <div className="flex items-center justify-between gap-4">
            <p className="text-ink-muted text-xs uppercase tracking-[0.22em]">
              [Testimonial]
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous testimonial"
                className="flex size-9 items-center justify-center rounded-full border border-border bg-white/70 text-foreground transition hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-white/80"
                onClick={() =>
                  setIndex((value) => (value - 1 + items.length) % items.length)
                }
              >
                <CaretLeftIcon className="size-4" weight="bold" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                className="flex size-9 items-center justify-center rounded-full border border-border bg-white/70 text-foreground transition hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-white/80"
                onClick={() => setIndex((value) => (value + 1) % items.length)}
              >
                <CaretRightIcon className="size-4" weight="bold" />
              </button>
            </div>
          </div>

          <div key={active?.name} className="testimonial-slide mt-8">
            <QuotesIcon className="size-8 text-primary" weight="duotone" />
            <blockquote className="mt-5 max-w-4xl font-display text-2xl leading-snug md:text-4xl">
              “{active?.quote}”
            </blockquote>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex gap-0.5 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon key={i} className="size-4" weight="fill" />
                ))}
              </div>
              <p className="text-sm font-medium">{active?.name}</p>
            </div>
          </div>

          <div className="mt-8 flex gap-2">
            {items.map((item, i) => (
              <button
                key={item.name}
                type="button"
                aria-label={`Show testimonial from ${item.name}`}
                className={`size-2 rounded-full transition ${
                  i === index ? "scale-125 bg-primary" : "bg-foreground/20 dark:bg-white/25"
                }`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
