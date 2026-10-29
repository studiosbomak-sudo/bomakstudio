"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 56,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.filter = "none";
      el.style.clipPath = "none";
      return;
    }

    const fromVars = {
      opacity: 0,
      y,
      filter: "blur(12px)",
      clipPath: "inset(12% 0 0 0)",
    };

    const ctx = gsap.context(() => {
      gsap.set(el, fromVars);

      const anim = gsap.to(el, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        clipPath: "inset(0% 0 0 0)",
        duration: 1.15,
        delay,
        ease: "power3.out",
        paused: true,
      });

      // Only arm a new play after the element fully leaves the viewport.
      // Prevents ScrollTrigger.refresh() from re-firing mid-view (page flash loop).
      let canPlay = true;

      const play = () => {
        if (!canPlay) return;
        canPlay = false;
        anim.restart(true);
      };

      const reset = () => {
        anim.pause(0);
        gsap.set(el, fromVars);
        canPlay = true;
      };

      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        end: "bottom top",
        onEnter: play,
        onEnterBack: play,
        onLeave: reset,
        onLeaveBack: reset,
      });
    }, el);

    return () => ctx.revert();
  }, [delay, y]);

  return (
    <div ref={ref} className={`reveal-hidden ${className}`}>
      {children}
    </div>
  );
}
