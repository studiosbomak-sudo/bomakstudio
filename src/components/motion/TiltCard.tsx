"use client";

import { useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

type TiltCardProps = {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
};

export function TiltCard({ children, className, intensity = 10 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateY: nx * intensity,
      rotateX: -ny * intensity,
      y: -4,
      transformPerspective: 900,
      transformStyle: "preserve-3d",
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, {
      rotateY: 0,
      rotateX: 0,
      y: 0,
      duration: 0.7,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  return (
    <div
      ref={ref}
      className={cn("will-change-transform [transform-style:preserve-3d]", className)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </div>
  );
}
