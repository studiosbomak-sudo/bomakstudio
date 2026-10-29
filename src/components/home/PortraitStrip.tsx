"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type PortraitStripProps = {
  images: string[];
};

export function PortraitStrip({ images }: PortraitStripProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const pool = images.filter(Boolean);
  const loop = pool.length > 0 ? [...pool, ...pool] : [];

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track || pool.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const cards = gsap.utils.toArray<HTMLElement>("[data-strip-card]", track);
    const tweens: gsap.core.Tween[] = [];
    const triggers: ScrollTrigger[] = [];

    const introFrom = {
      opacity: 0,
      y: isMobile ? 36 : 80,
      rotateX: isMobile ? 8 : 18,
      scale: isMobile ? 0.96 : 0.92,
      transformOrigin: "50% 100%",
    };

    gsap.set(stage, { transformPerspective: isMobile ? 900 : 1400 });
    gsap.set(cards, introFrom);

    const intro = gsap.timeline({ paused: true });
    intro.to(cards, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      scale: 1,
      duration: 1.1,
      stagger: 0.05,
      ease: "power4.out",
    });

    if (!reduced) {
      tweens.push(
        gsap.to(track, {
          xPercent: -50,
          duration: Math.max(20, pool.length * 3.6),
          ease: "none",
          repeat: -1,
        }),
      );

      cards.forEach((card, i) => {
        tweens.push(
          gsap.to(card, {
            y: isMobile ? (i % 2 === 0 ? -4 : 4) : i % 2 === 0 ? -12 : 10,
            rotateY: isMobile ? 0 : i % 2 === 0 ? 5 : -5,
            duration: 3.2 + (i % 5) * 0.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: 1.1 + (i % 6) * 0.1,
            paused: true,
          }),
        );
      });

      if (!isMobile) {
        triggers.push(
          ScrollTrigger.create({
            trigger: stage,
            start: "top 75%",
            end: "bottom top",
            onUpdate: (self) => {
              gsap.to(stage, {
                rotateX: self.progress * -6,
                y: self.progress * -28,
                scale: 1 + self.progress * 0.04,
                duration: 0.3,
                overwrite: "auto",
              });
            },
          }),
        );
      }
    }

    const floatTweens = tweens.slice(reduced ? 0 : 1);

    let canPlayIntro = true;
    const playIntro = () => {
      if (!canPlayIntro) return;
      canPlayIntro = false;
      floatTweens.forEach((t) => t.pause(0));
      gsap.set(cards, introFrom);
      intro.restart(true);
      intro.eventCallback("onComplete", () => {
        floatTweens.forEach((t) => t.restart(true));
      });
    };
    const resetIntro = () => {
      intro.eventCallback("onComplete", null);
      intro.pause(0);
      floatTweens.forEach((t) => t.pause(0));
      gsap.set(cards, introFrom);
      canPlayIntro = true;
    };

    triggers.push(
      ScrollTrigger.create({
        trigger: stage,
        start: "top 85%",
        end: "bottom top",
        onEnter: playIntro,
        onEnterBack: playIntro,
        onLeave: resetIntro,
        onLeaveBack: resetIntro,
      }),
    );

    return () => {
      intro.kill();
      tweens.forEach((t) => t.kill());
      triggers.forEach((t) => t.kill());
    };
  }, [pool.length]);

  if (pool.length === 0) return null;

  return (
    <div
      ref={stageRef}
      className="portrait-strip relative mt-6 w-[100vw] max-w-[100vw] overflow-hidden py-1 left-1/2 -translate-x-1/2 md:mt-14 md:py-0"
      aria-label="Featured photography strip"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--hero-fade)] to-transparent md:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--hero-fade)] to-transparent md:w-24" />

      <div
        ref={trackRef}
        className="flex w-max items-end gap-2.5 px-4 will-change-transform md:gap-4 md:px-8 [transform-style:preserve-3d]"
      >
        {loop.map((src, index) => (
          <Link
            key={`${src}-${index}`}
            href="/portfolio"
            data-strip-card
            className="portrait-strip-card relative block aspect-[3/4] w-[32vw] max-w-[150px] shrink-0 overflow-hidden rounded-[1.2rem] bg-muted shadow-[0_18px_40px_rgba(0,120,180,0.12)] transition-[box-shadow] duration-500 hover:shadow-[0_24px_50px_rgba(0,167,242,0.22)] md:w-[170px] md:max-w-[210px] md:rounded-[1.6rem] lg:w-[190px]"
          >
            <Image
              src={src}
              alt=""
              fill
              unoptimized
              className="object-cover transition duration-700 hover:scale-105"
              sizes="200px"
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10" />
          </Link>
        ))}
      </div>
    </div>
  );
}
