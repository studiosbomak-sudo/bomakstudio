"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { FaqSection } from "@/components/faq/FaqSection";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { AboutContent } from "@/lib/cms/types";

gsap.registerPlugin(ScrollTrigger);

function splitHeroTitle(title: string) {
  const match = title.match(/^(.*?)\s+(meets\s+.*)$/i);
  if (match) return { line1: match[1], line2: match[2] };
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return { line1: title, line2: "" };
  const mid = Math.ceil(words.length / 2);
  return {
    line1: words.slice(0, mid).join(" "),
    line2: words.slice(mid).join(" "),
  };
}

function PersonPhoto({
  src,
  name,
  className = "",
}: {
  src?: string | null;
  name: string;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-primary/20 via-muted to-foreground/10 ${className}`}
      >
        <span className="font-display text-4xl text-foreground/70">{initials}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      <Image
        src={src}
        alt={name}
        fill
        unoptimized
        className="object-cover transition duration-700 group-hover:scale-105"
        sizes="(max-width: 768px) 100vw, 33vw"
      />
    </div>
  );
}

export function AboutView({ content }: { content: AboutContent }) {
  const heroRef = useRef<HTMLElement>(null);
  const heroLines = splitHeroTitle(content.hero.title);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll(".about-hero-line");
      const copy = el.querySelectorAll(".about-hero-copy");
      const media = el.querySelectorAll(".about-hero-media");

      gsap.set(lines, { yPercent: 110 });
      gsap.set(copy, { opacity: 0, y: 28 });
      gsap.set(media, { scale: 1.12, opacity: 0.7 });

      const tl = gsap.timeline({ paused: true });
      tl.to(lines, {
        yPercent: 0,
        duration: 1.15,
        ease: "power4.out",
        stagger: 0.1,
      })
        .to(
          copy,
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.6",
        )
        .to(
          media,
          {
            scale: 1,
            opacity: 1,
            duration: 1.4,
            ease: "power3.out",
          },
          0,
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
        gsap.set(copy, { opacity: 0, y: 28 });
        gsap.set(media, { scale: 1.12, opacity: 0.7 });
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
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="pb-24">
      <section ref={heroRef} className="relative min-h-[78svh] overflow-hidden ink-panel">
        <div className="about-hero-media absolute inset-0">
          <Image
            src={content.hero.image}
            alt="Bomak Studios studio"
            fill
            priority
            unoptimized
            className="object-cover opacity-50"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-white/35 dark:from-black dark:via-black/55 dark:to-black/30" />
        </div>
        <div className="relative z-10 mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-5 pb-16 pt-32 md:px-8 md:pb-24">
          <p className="about-hero-copy text-ink-muted text-xs uppercase tracking-[0.28em]">
            {content.hero.eyebrow}
          </p>
          <div className="mt-4 overflow-hidden">
            <h1 className="font-display text-[clamp(2.8rem,9vw,6.5rem)] leading-[0.92] text-foreground dark:text-white">
              <span className="about-hero-line inline-block">{heroLines.line1}</span>
            </h1>
          </div>
          {heroLines.line2 ? (
            <div className="overflow-hidden">
              <h1 className="font-display text-[clamp(2.8rem,9vw,6.5rem)] leading-[0.92] text-primary">
                <span className="about-hero-line inline-block">{heroLines.line2}</span>
              </h1>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="grid gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-5">
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Hello there
            </p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">{content.welcome.title}</h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-7">
            <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
              {content.welcome.body}
            </p>
          </Reveal>
        </div>
      </section>

      {content.photographer ? (
        <section
          id="doubra"
          className="scroll-mt-24 border-y border-border bg-muted/30"
        >
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
            <Reveal>
              <div className="md:float-left md:mb-8 md:mr-10 md:w-[min(42%,26rem)] lg:mr-14 lg:w-[min(40%,28rem)]">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-muted md:mx-0 md:max-w-none">
                  <Image
                    src={content.photographer.image}
                    alt="Doubra Jesutofunmi Eshofonie — Bomak Studios"
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                </div>
              </div>

              <p className="mt-8 text-xs uppercase tracking-[0.25em] text-muted-foreground md:mt-0">
                {content.photographer.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-4xl md:text-5xl">
                {content.photographer.title}
              </h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                {content.photographer.body
                  .split(/\n\s*\n/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                  ))}
              </div>
              <div className="clear-both" />
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              <Image
                src={content.story.image}
                alt="Bomak Studios craft"
                fill
                unoptimized
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Established 2014
            </p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">{content.story.title}</h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
              {content.story.body}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Leadership</p>
          <h2 className="mt-3 font-display text-4xl md:text-6xl">Our team</h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Ace photographers, videographers, editors, and a creative director—each bringing
            professionalism, passion, and an eye for detail to every project.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-3">
          {content.leads.map((person, index) => (
            <Reveal key={person.name} delay={index * 0.08}>
              <article className="group flex h-full flex-col">
                <PersonPhoto
                  src={person.image}
                  name={person.name}
                  className="aspect-[4/5]"
                />
                <div className="mt-5 flex flex-col gap-2 border-t border-border pt-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-primary">{person.since}</p>
                  <h3 className="font-display text-2xl">{person.name}</h3>
                  <p className="text-sm text-muted-foreground">{person.role}</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">{person.bio}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="ink-panel">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <Reveal>
            <p className="text-ink-muted text-xs uppercase tracking-[0.25em]">
              Bomak Studios team
            </p>
            <h2 className="mt-3 font-display text-4xl text-foreground md:text-6xl dark:text-hero-ink">
              The people behind the lens
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.team.map((member, index) => (
              <Reveal key={`${member.name}-${member.role}`} delay={(index % 4) * 0.05}>
                <article className="group">
                  <PersonPhoto
                    src={member.image}
                    name={member.name}
                    className="aspect-[3/4]"
                  />
                  <div className="mt-4">
                    <h3 className="font-display text-xl text-foreground dark:text-hero-ink">
                      {member.name}
                    </h3>
                    <p className="text-ink-soft mt-1 text-sm">{member.role}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-primary">
                      {member.since}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Process</p>
          <h2 className="mt-3 font-display text-4xl md:text-6xl">Our approach</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {content.approachIntro}
          </p>
        </Reveal>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {content.approach.map((item, index) => (
            <Reveal key={item.step} delay={index * 0.08}>
              <article className="h-full border-t border-border pt-6">
                <p className="font-display text-5xl text-primary/80">{item.step}</p>
                <h3 className="mt-4 font-display text-2xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Principles</p>
            <h2 className="mt-3 font-display text-4xl md:text-6xl">Our values</h2>
          </Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {content.values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06}>
                <article className="h-full rounded-none border border-border bg-background/70 p-8">
                  <h3 className="font-display text-2xl">{value.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {value.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FaqSection />

      <section className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8 md:py-32">
        <Reveal>
          <h2 className="font-display text-4xl md:text-7xl">{content.closing.title}</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {content.closing.body}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button nativeButton={false} render={<Link href="/contact" />} size="lg">
              Start a conversation
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/portfolio" />}
              size="lg"
              variant="outline"
            >
              View the work
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
