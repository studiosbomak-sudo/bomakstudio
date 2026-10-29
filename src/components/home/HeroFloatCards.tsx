"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CaretLeftIcon,
  CaretRightIcon,
  DotsThreeIcon,
} from "@phosphor-icons/react";

gsap.registerPlugin(ScrollTrigger);

type HeroFloatCardsProps = {
  images: string[];
};

const AUTO_MS = 1500;

function CinematicCardMedia({
  src,
  alt,
  priority,
  sizes,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(src);
  const [incoming, setIncoming] = useState<string | null>(null);
  const animatingRef = useRef(false);
  const queuedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!src || src === current) return;
    if (animatingRef.current) {
      queuedRef.current = src;
      return;
    }
    setIncoming(src);
  }, [src, current]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !incoming) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const outLayer = wrap.querySelector<HTMLElement>('[data-layer="current"]');
    const inLayer = wrap.querySelector<HTMLElement>('[data-layer="next"]');
    if (!outLayer || !inLayer) return;

    animatingRef.current = true;

    if (reduced) {
      setCurrent(incoming);
      setIncoming(null);
      animatingRef.current = false;
      return;
    }

    gsap.killTweensOf([outLayer, inLayer]);
    gsap.set(inLayer, {
      opacity: 0,
      scale: 1.14,
      filter: "blur(14px) brightness(1.08)",
      zIndex: 2,
    });
    gsap.set(outLayer, { zIndex: 1 });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        setCurrent(incoming);
        setIncoming(null);
        animatingRef.current = false;
        const queued = queuedRef.current;
        queuedRef.current = null;
        if (queued && queued !== incoming) {
          setIncoming(queued);
        }
      },
    });

    tl.to(
      outLayer,
      {
        opacity: 0,
        scale: 1.06,
        filter: "blur(10px) brightness(0.85)",
        duration: 0.95,
      },
      0,
    ).to(
      inLayer,
      {
        opacity: 1,
        scale: 1,
        filter: "blur(0px) brightness(1)",
        duration: 1.05,
        ease: "power3.out",
      },
      0.08,
    );

    // Soft Ken Burns settle on the incoming frame
    tl.to(
      inLayer,
      {
        scale: 1.045,
        duration: 1.35,
        ease: "sine.out",
      },
      0.55,
    );

    return () => {
      tl.kill();
    };
  }, [incoming]);

  return (
    <div ref={wrapRef} className="hero-float-card__media">
      <div data-layer="current" className="hero-float-card__layer">
        {current ? (
          <Image
            src={current}
            alt={alt}
            fill
            unoptimized
            priority={priority}
            className="object-cover"
            sizes={sizes}
          />
        ) : null}
      </div>
      {incoming ? (
        <div data-layer="next" className="hero-float-card__layer">
          <Image
            src={incoming}
            alt={alt}
            fill
            unoptimized
            priority={priority}
            className="object-cover"
            sizes={sizes}
          />
        </div>
      ) : null}
    </div>
  );
}

export function HeroFloatCards({ images = [] }: HeroFloatCardsProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const clusterRef = useRef<HTMLDivElement>(null);
  const ghostsRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [offset, setOffset] = useState(0);

  const pool = (images ?? []).filter(Boolean);
  const len = Math.max(pool.length, 1);
  const mainSrc = pool[offset % len] ?? "";
  const topSrc = pool[(offset + 1) % len] ?? mainSrc;
  const bottomSrc = pool[(offset + 2) % len] ?? mainSrc;
  const ghostA = pool[(offset + 3) % len] ?? mainSrc;
  const ghostB = pool[(offset + 4) % len] ?? topSrc;

  const step = useEffectEvent((delta: number) => {
    setOffset((value) => (value + delta + len) % len);
  });

  useEffect(() => {
    const stage = stageRef.current;
    const cluster = clusterRef.current;
    const ghostLayer = ghostsRef.current;
    const glow = glowRef.current;
    if (!stage || !cluster || !ghostLayer || pool.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const cards = gsap.utils.toArray<HTMLElement>("[data-float-card]", cluster);
    const ghosts = gsap.utils.toArray<HTMLElement>("[data-float-ghost]", ghostLayer);
    const chips = gsap.utils.toArray<HTMLElement>("[data-float-chip]", cluster);
    const floatTweens: gsap.core.Tween[] = [];

    // Mobile uses a clear left / center / right fan so all three cards stay readable.
    const baseRotateZ = isMobile ? [-7, 0, 7] : [7, -5, -2.5];
    const baseZ = isMobile ? [10, 28, 44] : [40, 90, 130];

    gsap.set(cluster, { transformPerspective: 1200, transformStyle: "preserve-3d" });
    gsap.set(ghostLayer, { transformPerspective: 1200, transformStyle: "preserve-3d" });
    gsap.set(cards, {
      opacity: 0,
      y: 48,
      z: -80,
      rotateX: 18,
      rotateZ: (i: number) => baseRotateZ[i] ?? 0,
      scale: 0.86,
      transformPerspective: 1200,
      transformStyle: "preserve-3d",
      force3D: true,
    });
    gsap.set(chips, { opacity: 0, y: 24, scale: 0.9 });
    gsap.set(ghosts, { opacity: 0, scale: 0.88, z: -160 });
    if (glow) gsap.set(glow, { opacity: 0, scale: 0.7 });

    const intro = gsap.timeline({ paused: true });
    intro
      .to(ghosts, {
        opacity: 0.3,
        scale: 1,
        z: -120,
        duration: 1.15,
        stagger: 0.1,
        ease: "power3.out",
      })
      .to(
        cards,
        {
          opacity: 1,
          y: 0,
          z: (i: number) => baseZ[i] ?? 60,
          rotateX: 0,
          rotateZ: (i: number) => baseRotateZ[i] ?? 0,
          scale: 1,
          duration: 1.15,
          stagger: 0.13,
          ease: "power4.out",
        },
        "-=0.8",
      )
      .to(
        chips,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.5",
      );

    if (glow) {
      intro.to(
        glow,
        { opacity: 0.75, scale: 1, duration: 0.9, ease: "power2.out" },
        "-=0.7",
      );
    }

    let canPlayIntro = true;
    const playIntro = () => {
      if (!canPlayIntro) return;
      canPlayIntro = false;
      intro.restart(true);
    };
    const resetIntro = () => {
      intro.pause(0);
      gsap.set(cards, {
        opacity: 0,
        y: 48,
        z: -80,
        rotateX: 18,
        rotateZ: (i: number) => baseRotateZ[i] ?? 0,
        scale: 0.86,
      });
      gsap.set(chips, { opacity: 0, y: 24, scale: 0.9 });
      gsap.set(ghosts, { opacity: 0, scale: 0.88, z: -160 });
      if (glow) gsap.set(glow, { opacity: 0, scale: 0.7 });
      canPlayIntro = true;
    };

    const introTrigger = ScrollTrigger.create({
      trigger: stage,
      start: "top 85%",
      end: "bottom top",
      onEnter: playIntro,
      onEnterBack: playIntro,
      onLeave: resetIntro,
      onLeaveBack: resetIntro,
    });

    const onMove = (event: PointerEvent) => {
      if (reduced) return;
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      gsap.to(cluster, {
        x: nx * 34,
        y: ny * 22,
        rotateY: nx * 18,
        rotateX: -ny * 12,
        duration: 0.85,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(ghostLayer, {
        x: nx * 16,
        y: ny * 12,
        rotateY: nx * 8,
        rotateX: -ny * 5,
        duration: 1.15,
        ease: "power3.out",
        overwrite: "auto",
      });
      if (glow) {
        gsap.to(glow, {
          x: nx * 40,
          opacity: 0.55 + Math.abs(nx) * 0.25,
          duration: 1,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const onLeave = () => {
      gsap.to([cluster, ghostLayer], {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 1.1,
        ease: "power3.out",
        overwrite: "auto",
      });
      if (glow) {
        gsap.to(glow, { x: 0, opacity: 0.7, duration: 1.1, ease: "power3.out" });
      }
    };

    if (!reduced) {
      const orbits = isMobile
        ? [
            { y: -4, z: 14, rotateY: 1.5, rotateZ: -5, rotateX: -1, duration: 3.8 },
            { y: 4, z: 32, rotateY: -2, rotateZ: 0, rotateX: 1, duration: 4.3 },
            { y: -3, z: 48, rotateY: 1.5, rotateZ: 9, rotateX: -1, duration: 4 },
          ]
        : [
            { y: -18, z: 58, rotateY: 7, rotateZ: 9, rotateX: -3, duration: 3.4 },
            { y: 14, z: 78, rotateY: -9, rotateZ: -8, rotateX: 4, duration: 4.1 },
            { y: -12, z: 152, rotateY: 6, rotateZ: 0.5, rotateX: -2.5, duration: 3.7 },
          ];

      cards.forEach((card, i) => {
        const orbit = orbits[i] ?? orbits[0];
        const restZ = baseZ[i] ?? 60;
        const restRotateZ = baseRotateZ[i] ?? 0;
        floatTweens.push(
          gsap.fromTo(
            card,
            {
              y: 0,
              z: restZ,
              rotateY: 0,
              rotateZ: restRotateZ,
              rotateX: 0,
            },
            {
              y: orbit.y,
              z: orbit.z,
              rotateY: orbit.rotateY,
              rotateZ: orbit.rotateZ,
              rotateX: orbit.rotateX,
              duration: orbit.duration,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: 1.4 + i * 0.18,
              immediateRender: false,
            },
          ),
        );
      });

      if (!isMobile) {
        ghosts.forEach((ghost, i) => {
          floatTweens.push(
            gsap.to(ghost, {
              y: i % 2 === 0 ? 22 : -18,
              z: i % 2 === 0 ? -40 : -20,
              rotateY: i % 2 === 0 ? 8 : -6,
              duration: 5 + i * 0.6,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: 1.6,
            }),
          );
        });
      }

      if (glow) {
        floatTweens.push(
          gsap.to(glow, {
            scale: isMobile ? 1.05 : 1.12,
            opacity: isMobile ? 0.7 : 0.85,
            duration: 2.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: 1.8,
          }),
        );
      }

      if (!isMobile) {
        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerleave", onLeave);
      }
    }

    return () => {
      introTrigger.kill();
      intro.kill();
      floatTweens.forEach((tween) => tween.kill());
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      gsap.set([cluster, ghostLayer, glow, ...ghosts, ...cards, ...chips].filter(Boolean), {
        clearProps: "all",
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (pool.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      if (pausedRef.current) return;
      step(1);
    }, AUTO_MS);

    return () => window.clearInterval(id);
  }, [pool.length, step]);

  if (pool.length === 0) return null;

  return (
    <div
      ref={stageRef}
      className="hero-float-stage relative mx-auto aspect-[5/4] w-full max-w-[440px] overflow-visible md:aspect-auto md:h-[520px] md:max-w-none lg:h-[580px]"
      onPointerEnter={() => {
        pausedRef.current = true;
      }}
      onPointerLeave={() => {
        pausedRef.current = false;
      }}
      onFocusCapture={() => {
        pausedRef.current = true;
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          pausedRef.current = false;
        }
      }}
    >
      <div ref={glowRef} className="hero-float-glow" aria-hidden />

      <div
        ref={ghostsRef}
        className="hero-float-ghosts pointer-events-none absolute inset-0 hidden md:block"
      >
        <div
          data-float-ghost
          className="absolute top-[8%] left-[-8%] size-[42%] overflow-hidden rounded-[2rem] opacity-0 blur-2xl md:rounded-[2.5rem]"
        >
          {ghostA ? (
            <Image src={ghostA} alt="" fill unoptimized className="object-cover" sizes="240px" />
          ) : null}
        </div>
        <div
          data-float-ghost
          className="absolute right-[-6%] bottom-[6%] size-[38%] overflow-hidden rounded-[2rem] opacity-0 blur-2xl md:rounded-[2.5rem]"
        >
          {ghostB ? (
            <Image src={ghostB} alt="" fill unoptimized className="object-cover" sizes="220px" />
          ) : null}
        </div>
        <div
          data-float-ghost
          className="absolute top-[42%] left-[38%] size-[28%] overflow-hidden rounded-[1.75rem] opacity-0 blur-3xl"
        >
          {topSrc ? (
            <Image src={topSrc} alt="" fill unoptimized className="object-cover" sizes="160px" />
          ) : null}
        </div>
      </div>

      <div ref={clusterRef} className="hero-float-cluster absolute inset-0">
        {/* Back-left card — kept visible on mobile */}
        <article
          data-float-card
          className="hero-float-card top-[6%] left-[2%] z-10 aspect-[4/5] w-[40%] max-w-[150px] origin-center md:top-[2%] md:right-[8%] md:left-auto md:z-20 md:aspect-square md:w-[42%] md:max-w-[220px]"
        >
          {topSrc ? (
            <CinematicCardMedia
              src={topSrc}
              alt="Featured Bomak Studios photograph"
              priority
              sizes="(max-width: 767px) 150px, 220px"
            />
          ) : null}
          <span
            data-float-chip
            className="absolute top-2 right-2 z-10 hidden size-8 items-center justify-center rounded-full bg-white text-[#121820] shadow-[0_8px_24px_rgba(0,0,0,0.35)] md:top-3 md:right-3 md:flex"
          >
            <DotsThreeIcon className="size-4" weight="bold" />
          </span>
        </article>

        {/* Center / main card */}
        <article
          data-float-card
          className="hero-float-card top-[14%] left-[26%] z-30 aspect-[4/5] w-[48%] max-w-[190px] origin-center md:top-[14%] md:left-[4%] md:w-[58%] md:max-w-[300px]"
        >
          {mainSrc ? (
            <CinematicCardMedia
              src={mainSrc}
              alt="Featured Bomak Studios portrait"
              priority
              sizes="(max-width: 767px) 190px, 300px"
            />
          ) : null}
          <Link
            data-float-chip
            href="/services"
            className="absolute bottom-3 left-1/2 z-10 flex h-9 w-[78%] -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-b from-[#33bcff] via-primary to-[#0086c7] text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(0,167,242,0.45)] md:bottom-4 md:h-11 md:w-[72%] md:text-sm"
          >
            Book a session
          </Link>
        </article>

        {/* Front-right card — clearly offset so all three read */}
        <article
          data-float-card
          className="hero-float-card top-[28%] right-[1%] z-40 aspect-[4/5] w-[42%] max-w-[160px] origin-center md:top-auto md:right-[2%] md:bottom-[4%] md:w-[48%] md:max-w-[240px]"
        >
          {bottomSrc ? (
            <CinematicCardMedia
              src={bottomSrc}
              alt="Featured Bomak Studios portrait"
              priority
              sizes="(max-width: 767px) 160px, 240px"
            />
          ) : null}
        </article>

        <div
          data-float-chip
          className="absolute top-[58%] right-[42%] z-50 hidden max-w-[190px] -translate-y-1/2 rounded-full border border-border bg-white/85 px-4 py-2 text-center text-xs tracking-wide text-foreground shadow-[0_12px_40px_rgba(0,120,180,0.12)] backdrop-blur-xl md:right-[38%] md:block dark:border-white/15 dark:bg-black/45 dark:text-white dark:shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        >
          Your moment, today
        </div>

        <div
          data-float-chip
          className="absolute right-[3%] bottom-[2%] z-50 flex items-center gap-2 md:right-[6%] md:bottom-[42%] md:gap-3"
        >
          <button
            type="button"
            aria-label="Previous featured photos"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-white/80 text-foreground backdrop-blur-md transition hover:bg-white md:size-9 dark:border-white/20 dark:bg-white/5 dark:text-white/80 dark:hover:bg-white/15 dark:hover:text-white"
            onClick={() => step(-1)}
          >
            <CaretLeftIcon className="size-4" weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Next featured photos"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-white/80 text-foreground backdrop-blur-md transition hover:bg-white md:size-9 dark:border-white/20 dark:bg-white/5 dark:text-white/80 dark:hover:bg-white/15 dark:hover:text-white"
            onClick={() => step(1)}
          >
            <CaretRightIcon className="size-4" weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}
