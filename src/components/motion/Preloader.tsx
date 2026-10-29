"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import gsap from "gsap";

type PreloaderProps = {
  studioName?: string;
};

export function Preloader({ studioName = "Bomak Studios" }: PreloaderProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      tl.fromTo(
        ".preloader-mark",
        { scale: 0.82, opacity: 0, filter: "blur(8px)" },
        {
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.85,
          ease: "power3.out",
        },
      )
        .fromTo(
          ".preloader-word",
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.08,
          },
          "-=0.35",
        )
        .to(
          ".preloader-bar",
          {
            scaleX: 1,
            duration: 0.75,
            ease: "power2.inOut",
          },
          "-=0.2",
        )
        .to(".preloader-word, .preloader-mark", {
          y: -24,
          opacity: 0,
          duration: 0.45,
          ease: "power3.in",
          stagger: 0.03,
        })
        .to(
          ".preloader-shell",
          {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.85,
            ease: "power4.inOut",
          },
          "-=0.15",
        );
    });

    return () => ctx.revert();
  }, []);

  if (done) return null;

  const parts = studioName.split(" ");

  return (
    <div
      className="preloader-shell fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white text-foreground dark:bg-[#05080c] dark:text-hero-ink"
      style={{ clipPath: "inset(0 0 0 0)" }}
      aria-hidden={done}
    >
      <div className="preloader-mark relative mb-8 overflow-hidden rounded-md shadow-[0_0_40px_rgba(0,167,242,0.35)]">
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
        <Image
          src="/brand/bomak-logo.png"
          alt=""
          width={88}
          height={88}
          priority
          className="block bg-black"
        />
      </div>
      <div className="overflow-hidden">
        <p className="font-display text-4xl tracking-tight sm:text-6xl md:text-7xl">
          {parts.map((word) => (
            <span key={word} className="preloader-word inline-block pr-[0.25em]">
              {word}
            </span>
          ))}
        </p>
      </div>
      <div className="mt-10 h-px w-40 overflow-hidden bg-border dark:bg-white/20">
        <div className="preloader-bar h-full origin-left scale-x-0 bg-primary" />
      </div>
    </div>
  );
}
