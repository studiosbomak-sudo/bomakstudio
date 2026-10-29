"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

type PreloaderProps = {
  studioName?: string;
  onComplete?: () => void;
};

export function Preloader({
  studioName = "Bomak Studios",
  onComplete,
}: PreloaderProps) {
  const [done, setDone] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const finish = () => {
      document.body.style.overflow = prevOverflow;
      setDone(true);
      onComplete?.();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      finish();
      return;
    }

    const words = wordsRef.current
      ? gsap.utils.toArray<HTMLElement>(".preloader-word", wordsRef.current)
      : [];

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });

      if (markRef.current) {
        tl.fromTo(
          markRef.current,
          { scale: 0.82, opacity: 0, filter: "blur(8px)" },
          {
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.7,
            ease: "power3.out",
          },
        );
      }

      if (words.length) {
        tl.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            stagger: 0.08,
          },
          "-=0.3",
        );
      }

      if (barRef.current) {
        tl.to(
          barRef.current,
          {
            scaleX: 1,
            duration: 0.65,
            ease: "power2.inOut",
          },
          "-=0.2",
        );
      }

      const fadeTargets = [markRef.current, ...words].filter(Boolean);
      if (fadeTargets.length) {
        tl.to(fadeTargets, {
          y: -24,
          opacity: 0,
          duration: 0.4,
          ease: "power3.in",
          stagger: 0.03,
        });
      }

      tl.to(
        shell,
        {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.75,
          ease: "power4.inOut",
        },
        "-=0.12",
      );
    }, shell);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [onComplete]);

  if (done) return null;

  const parts = studioName.split(" ").filter(Boolean);

  return (
    <div
      ref={shellRef}
      className="preloader-shell fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white text-foreground dark:bg-[#05080c] dark:text-hero-ink"
      style={{ clipPath: "inset(0 0 0 0)" }}
      aria-hidden
      aria-busy="true"
    >
      <div
        ref={markRef}
        className="relative mb-8 overflow-hidden rounded-md shadow-[0_0_40px_rgba(0,167,242,0.35)]"
      >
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
        <p
          ref={wordsRef}
          className="font-display text-4xl tracking-tight sm:text-6xl md:text-7xl"
        >
          {parts.map((word) => (
            <span key={word} className="preloader-word inline-block pr-[0.25em]">
              {word}
            </span>
          ))}
        </p>
      </div>
      <div className="mt-10 h-px w-40 overflow-hidden bg-border dark:bg-white/20">
        <div
          ref={barRef}
          className="h-full origin-left scale-x-0 bg-primary"
        />
      </div>
    </div>
  );
}
