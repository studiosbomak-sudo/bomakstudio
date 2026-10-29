"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRightIcon,
  ChatCircleDotsIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FaqContent } from "@/lib/cms/types";
import type { FaqCategory, FaqItem } from "@/lib/faq-content";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export function FaqView({ content }: { content: FaqContent }) {
  const heroRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const faqCategories = content.categories as FaqCategory[];
  const faqHero = content.hero;

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();

    return faqCategories
      .map((category) => {
        if (activeCategory !== "all" && category.id !== activeCategory) {
          return { ...category, items: [] as FaqItem[] };
        }
        if (!q) return category;
        return {
          ...category,
          items: category.items.filter(
            (item) =>
              item.question.toLowerCase().includes(q) ||
              item.answer.toLowerCase().includes(q),
          ),
        };
      })
      .filter((category) => category.items.length > 0);
  }, [activeCategory, faqCategories, query]);

  const totalVisible = filteredCategories.reduce(
    (sum, category) => sum + category.items.length,
    0,
  );

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lines = el.querySelectorAll(".faq-hero-line");
    const copy = el.querySelectorAll(".faq-hero-copy");
    gsap.set(lines, { yPercent: 110 });
    gsap.set(copy, { opacity: 0, y: 24, filter: "blur(8px)" });

    const tl = gsap.timeline({ paused: true });
    tl.to(lines, {
      yPercent: 0,
      duration: 1.15,
      ease: "power4.out",
      stagger: 0.1,
    }).to(
      copy,
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
      },
      "-=0.55",
    );

    let canPlay = true;
    const play = () => {
      if (!canPlay) return;
      canPlay = false;
      tl.restart(true);
    };
    const reset = () => {
      tl.pause(0);
      gsap.set(lines, { yPercent: 110 });
      gsap.set(copy, { opacity: 0, y: 24, filter: "blur(8px)" });
      canPlay = true;
    };

    ScrollTrigger.create({
      trigger: el,
      start: "top 80%",
      end: "bottom top",
      onEnter: play,
      onEnterBack: play,
      onLeave: reset,
      onLeaveBack: reset,
    });

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === el) trigger.kill();
      });
    };
  }, []);

  return (
    <div className="pb-24">
      <section
        ref={heroRef}
        className="relative overflow-hidden ink-panel pt-28 md:pt-36"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          aria-hidden
          style={{
            background:
              "radial-gradient(900px 420px at 85% 10%, rgba(0,167,242,0.22), transparent 55%), radial-gradient(700px 360px at 10% 90%, rgba(0,167,242,0.1), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-20 md:px-8 md:pb-28">
          <p className="faq-hero-copy text-xs uppercase tracking-[0.28em] text-muted-foreground">
            {faqHero.eyebrow}
          </p>
          <div className="mt-4 [perspective:900px]">
            {(() => {
              const [first = faqHero.title, ...rest] = faqHero.title
                .split(",")
                .map((part) => part.trim())
                .filter(Boolean);
              const second = rest.join(", ");
              return (
                <>
                  <div className="overflow-hidden">
                    <h1 className="font-display text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-tight text-foreground">
                      <span className="faq-hero-line inline-block">
                        {second ? `${first},` : first}
                      </span>
                    </h1>
                  </div>
                  {second ? (
                    <div className="overflow-hidden">
                      <h1 className="font-display text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-tight text-primary">
                        <span className="faq-hero-line inline-block">{second}</span>
                      </h1>
                    </div>
                  ) : null}
                </>
              );
            })()}
          </div>
          <p className="faq-hero-copy mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">
            {faqHero.subtitle}
          </p>
          <div className="faq-hero-copy mt-8 flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link href="/contact" />} size="lg">
              Ask something else
              <ChatCircleDotsIcon data-icon="inline-end" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/services" />}
              size="lg"
              variant="outline"
            >
              View packages
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-12 md:px-8 md:pt-16">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative max-w-md flex-1">
              <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions…"
                className="h-11 pl-9"
                aria-label="Search FAQ"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {totalVisible} question{totalVisible === 1 ? "" : "s"}
              {query.trim() ? " matched" : " across the studio"}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-6 flex flex-wrap gap-2">
            <CategoryChip
              label="All"
              active={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
            />
            {faqCategories.map((category) => (
              <CategoryChip
                key={category.id}
                label={category.label}
                active={activeCategory === category.id}
                onClick={() => setActiveCategory(category.id)}
              />
            ))}
          </div>
        </Reveal>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-5 py-16 md:px-8 md:py-24">
        {filteredCategories.length === 0 ? (
          <Reveal>
            <div className="rounded-none border border-border bg-muted/30 px-6 py-14 text-center">
              <p className="font-display text-2xl">No matches for that search.</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Try another keyword, or{" "}
                <Link href="/contact" className="text-primary underline-offset-4 hover:underline">
                  send us a message
                </Link>
                .
              </p>
            </div>
          </Reveal>
        ) : (
          filteredCategories.map((category, index) => (
            <FaqCategoryBlock
              key={category.id}
              category={category}
              index={index}
            />
          ))
        )}
      </div>

      <section className="mx-auto max-w-7xl px-5 pb-8 md:px-8">
        <Reveal>
          <div className="relative overflow-hidden border border-border bg-gradient-to-br from-[#e8f6fc] via-white to-[#d7f1ff] px-6 py-12 md:px-12 md:py-16 dark:from-[#0d1520] dark:via-[#101821] dark:to-[#0a1018]">
            <div
              className="pointer-events-none absolute -right-16 -bottom-20 size-64 rounded-full bg-primary/15 blur-3xl"
              aria-hidden
            />
            <div className="relative max-w-2xl">
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Still deciding
              </p>
              <h2 className="mt-3 font-display text-3xl md:text-5xl">
                Tell us about your session.
              </h2>
              <p className="mt-4 text-muted-foreground">
                If your question isn’t listed, we’re happy to advise on timeline,
                location, and package fit—usually within one business day.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button nativeButton={false} render={<Link href="/contact" />} size="lg">
                  Contact the studio
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/about" />}
                  size="lg"
                  variant="outline"
                >
                  About Bomak
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? "default" : "outline"}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

function FaqCategoryBlock({
  category,
  index,
}: {
  category: FaqCategory;
  index: number;
}) {
  const blockRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const accent = el.querySelector("[data-faq-accent]");
    if (!accent) return;

    const tween = gsap.fromTo(
      accent,
      { scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={blockRef} id={category.id} className="scroll-mt-28">
      <Reveal delay={Math.min(index * 0.04, 0.16)}>
        <div className="mb-2 h-1 w-16 origin-left bg-primary" data-faq-accent />
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
          {String(index + 1).padStart(2, "0")}
        </p>
        <h2 className="mt-2 font-display text-3xl md:text-4xl">{category.label}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
          {category.description}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <div
          className={cn(
            "mt-8 border border-border/80 bg-background/70 px-4 md:px-6",
            "shadow-[0_20px_60px_rgba(0,120,180,0.06)]",
          )}
        >
          <FaqAccordion items={category.items} prominent />
        </div>
      </Reveal>
    </section>
  );
}
