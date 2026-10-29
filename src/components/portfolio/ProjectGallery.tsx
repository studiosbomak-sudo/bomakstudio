"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import {
  CaretLeftIcon,
  CaretRightIcon,
  MagnifyingGlassPlusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProjectGalleryProps = {
  images: string[];
  title: string;
  category: string;
};

export function ProjectGallery({
  images,
  title,
  category,
}: ProjectGalleryProps) {
  const [active, setActive] = useState<number | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const openAt = useCallback((index: number) => {
    setActive(index);
  }, []);

  if (images.length === 0) return null;

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
      <Reveal>
        <h2 className="font-display text-3xl">Gallery</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {images.length} frames from the {category.toLowerCase()} archive.
        </p>
      </Reveal>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((url, index) => (
          <Reveal key={url} delay={(index % 6) * 0.04}>
            <button
              type="button"
              ref={(node) => {
                thumbRefs.current[index] = node;
              }}
              onClick={() => openAt(index)}
              className="group relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-muted text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Preview ${title} frame ${index + 1}`}
            >
              <Image
                src={url}
                alt={`${title} ${index + 1}`}
                fill
                unoptimized
                className="object-cover transition duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
              <span className="pointer-events-none absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-white/90 text-foreground opacity-0 shadow-lg transition duration-500 group-hover:opacity-100 dark:bg-black/70 dark:text-white">
                <MagnifyingGlassPlusIcon className="size-5" weight="bold" />
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {active !== null && (
        <Lightbox
          images={images}
          title={title}
          index={active}
          getOriginEl={(i) => thumbRefs.current[i] ?? null}
          onIndexChange={setActive}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}

type LightboxProps = {
  images: string[];
  title: string;
  index: number;
  getOriginEl: (index: number) => HTMLElement | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

function Lightbox({
  images,
  title,
  index,
  getOriginEl,
  onIndexChange,
  onClose,
}: LightboxProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const openedRef = useRef(false);
  const indexRef = useRef(index);
  indexRef.current = index;

  const closeAnimated = useEffectEvent(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    const overlay = overlayRef.current;
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!overlay || !frame || !stage) {
      onClose();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onClose();
      return;
    }

    const origin = getOriginEl(indexRef.current)?.getBoundingClientRect();
    const current = frame.getBoundingClientRect();
    const tl = gsap.timeline({
      onComplete: () => onClose(),
    });

    tl.to(
      stage.querySelectorAll("[data-lb-ui]"),
      { opacity: 0, y: 8, duration: 0.22, ease: "power2.in" },
      0,
    );

    if (origin) {
      const scaleX = origin.width / Math.max(current.width, 1);
      const scaleY = origin.height / Math.max(current.height, 1);
      const dx =
        origin.left + origin.width / 2 - (current.left + current.width / 2);
      const dy =
        origin.top + origin.height / 2 - (current.top + current.height / 2);

      tl.to(
        frame,
        {
          x: dx,
          y: dy,
          scaleX,
          scaleY,
          borderRadius: 0,
          duration: 0.55,
          ease: "power3.inOut",
        },
        0,
      );
    } else {
      tl.to(
        frame,
        { scale: 0.88, opacity: 0, duration: 0.35, ease: "power2.in" },
        0,
      );
    }

    tl.to(overlay, { opacity: 0, duration: 0.35, ease: "power2.in" }, 0.15);
  });

  const go = useEffectEvent((dir: -1 | 1) => {
    if (closingRef.current || images.length < 2) return;
    const wrap = imgWrapRef.current;
    const next = (indexRef.current + dir + images.length) % images.length;

    if (!wrap || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onIndexChange(next);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onIndexChange(next);
        gsap.fromTo(
          wrap,
          { opacity: 0, x: dir * 36, scale: 0.97 },
          { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: "power3.out" },
        );
      },
    });
    tl.to(wrap, {
      opacity: 0,
      x: dir * -28,
      scale: 0.97,
      duration: 0.28,
      ease: "power2.in",
    });
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAnimated();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;

    const overlay = overlayRef.current;
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!overlay || !frame || !stage) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ui = stage.querySelectorAll("[data-lb-ui]");
    const origin = getOriginEl(index)?.getBoundingClientRect();

    if (reduced) {
      gsap.set(overlay, { opacity: 1 });
      gsap.set(frame, { clearProps: "all" });
      gsap.set(ui, { opacity: 1 });
      return;
    }

    gsap.set(overlay, { opacity: 0 });
    gsap.set(ui, { opacity: 0, y: 12 });

    if (origin) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetW = Math.min(vw * 0.92, 1100);
      const targetH = Math.min(vh * 0.86, targetW * 1.25);
      const targetLeft = (vw - targetW) / 2;
      const targetTop = (vh - targetH) / 2;

      gsap.set(frame, {
        position: "fixed",
        left: origin.left,
        top: origin.top,
        width: origin.width,
        height: origin.height,
        borderRadius: 0,
        x: 0,
        y: 0,
        scale: 1,
        transformOrigin: "center center",
      });

      gsap
        .timeline()
        .to(overlay, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
        .to(
          frame,
          {
            left: targetLeft,
            top: targetTop,
            width: targetW,
            height: targetH,
            borderRadius: 18,
            duration: 0.75,
            ease: "power3.inOut",
          },
          0.05,
        )
        .to(
          ui,
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" },
          0.45,
        );
      return;
    }

    gsap.set(frame, { scale: 0.9, opacity: 0 });
    gsap
      .timeline()
      .to(overlay, { opacity: 1, duration: 0.35, ease: "power2.out" })
      .to(frame, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.05)
      .to(ui, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.2);
  }, [getOriginEl, index]);

  const src = images[index];
  if (!src) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[80] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} preview`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#05070a]/80 backdrop-blur-md"
        aria-label="Close preview"
        onClick={() => closeAnimated()}
      />

      <div
        ref={stageRef}
        className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center p-4 md:p-8"
      >
        <div
          ref={frameRef}
          className={cn(
            "pointer-events-auto relative overflow-hidden bg-black shadow-[0_40px_120px_rgba(0,0,0,0.55)]",
            "h-[min(86vh,calc(92vw*1.25))] w-[min(92vw,1100px)] rounded-[1.125rem]",
          )}
        >
          <div ref={imgWrapRef} className="absolute inset-0">
            <Image
              src={src}
              alt={`${title} ${index + 1}`}
              fill
              unoptimized
              priority
              className="object-contain"
              sizes="100vw"
            />
          </div>
        </div>

        <div
          data-lb-ui
          className="pointer-events-auto absolute top-4 right-4 md:top-6 md:right-6"
        >
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="Close"
            onClick={() => closeAnimated()}
            className="rounded-full bg-white/90 text-foreground shadow-lg backdrop-blur dark:bg-black/70 dark:text-white"
          >
            <XIcon weight="bold" />
          </Button>
        </div>

        {images.length > 1 && (
          <>
            <div
              data-lb-ui
              className="pointer-events-auto absolute top-1/2 left-3 -translate-y-1/2 md:left-6"
            >
              <Button
                type="button"
                size="icon"
                variant="secondary"
                aria-label="Previous image"
                onClick={() => go(-1)}
                className="rounded-full bg-white/90 text-foreground shadow-lg backdrop-blur dark:bg-black/70 dark:text-white"
              >
                <CaretLeftIcon weight="bold" />
              </Button>
            </div>
            <div
              data-lb-ui
              className="pointer-events-auto absolute top-1/2 right-3 -translate-y-1/2 md:right-6"
            >
              <Button
                type="button"
                size="icon"
                variant="secondary"
                aria-label="Next image"
                onClick={() => go(1)}
                className="rounded-full bg-white/90 text-foreground shadow-lg backdrop-blur dark:bg-black/70 dark:text-white"
              >
                <CaretRightIcon weight="bold" />
              </Button>
            </div>
          </>
        )}

        <div
          data-lb-ui
          className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-1 text-center md:bottom-8"
        >
          <p className="rounded-full bg-black/45 px-4 py-1.5 text-xs tracking-[0.2em] text-white/90 uppercase backdrop-blur-sm">
            {index + 1} / {images.length}
          </p>
          <p className="text-sm text-white/70">{title}</p>
        </div>
      </div>
    </div>
  );
}
