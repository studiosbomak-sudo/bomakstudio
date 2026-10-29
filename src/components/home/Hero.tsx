"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { HeroFloatCards } from "@/components/home/HeroFloatCards";
import { PortraitStrip } from "@/components/home/PortraitStrip";
import { Button, onDarkOutline } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

type HeroProps = {
  tagline: string;
  images: string[];
};

export function Hero({ tagline, images = [] }: HeroProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll(".hero-line");
      const rest = el.querySelectorAll(".hero-sub, .hero-cta");

      gsap.set(lines, {
        yPercent: 110,
        rotateX: 40,
        transformOrigin: "50% 100%",
      });
      gsap.set(rest, { opacity: 0, y: 28, filter: "blur(8px)" });

      const tl = gsap.timeline({ paused: true });
      tl.to(lines, {
        yPercent: 0,
        rotateX: 0,
        duration: 1.25,
        ease: "power4.out",
        stagger: 0.14,
      }).to(
        rest,
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1,
          ease: "power3.out",
          stagger: 0.1,
        },
        "-=0.7",
      );

      let canPlay = true;
      const play = () => {
        if (!canPlay) return;
        canPlay = false;
        tl.restart(true);
      };
      const reset = () => {
        tl.pause(0);
        gsap.set(lines, {
          yPercent: 110,
          rotateX: 40,
          transformOrigin: "50% 100%",
        });
        gsap.set(rest, { opacity: 0, y: 28, filter: "blur(8px)" });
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
    <section ref={ref} className="hero-shell relative min-h-[100svh] overflow-hidden">
      <div className="hero-shell-fade pointer-events-none absolute inset-x-0 bottom-0 h-32" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end gap-6 px-5 pt-28 pb-10 md:justify-center md:gap-8 md:px-8 md:pb-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-6">
          <div className="relative z-20 order-2 md:order-1">
            <p className="hero-sub text-ink-muted text-xs tracking-[0.28em] uppercase">
              Photography studio
            </p>
            <div className="relative mt-4 [perspective:900px]">
              <div className="overflow-hidden">
                <h1 className="font-display text-[clamp(3.4rem,11vw,7.8rem)] leading-[0.88] tracking-tight text-foreground dark:text-white">
                  <span className="hero-line inline-block">Bomak</span>
                </h1>
              </div>
              <div className="overflow-hidden">
                <h1 className="font-display text-[clamp(3.4rem,11vw,7.8rem)] leading-[0.88] tracking-tight text-primary">
                  <span className="hero-line inline-block">Studios</span>
                </h1>
              </div>
            </div>
            <p className="hero-sub text-ink-soft mt-6 max-w-md text-base md:text-lg">
              {tagline}
            </p>
            <div className="hero-cta mt-8 flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/portfolio" />}
                size="lg"
              >
                View the work
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/services" />}
                size="lg"
                variant="outline"
                className={onDarkOutline}
              >
                Book a session
              </Button>
            </div>
          </div>

          <div className="relative z-30 order-1 w-full md:order-2 md:-mr-4 lg:mr-0">
            <HeroFloatCards images={images} />
          </div>
        </div>

        <PortraitStrip images={images} />
      </div>
    </section>
  );
}
