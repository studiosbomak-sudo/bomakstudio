"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function shouldDisableSmoothScroll(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/studio-control")
  );
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const disableSmooth = shouldDisableSmoothScroll(pathname);

  useEffect(() => {
    if (disableSmooth) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      autoResize: true,
      // Use document scrollHeight so late-loading gallery images keep the footer reachable.
      naiveDimensions: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let lastScrollHeight = 0;
    const refreshScrollMetrics = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        const nextHeight = document.documentElement.scrollHeight;
        // Ignore tiny/noisy resizes so ScrollTrigger.refresh cannot loop-fire animations
        if (Math.abs(nextHeight - lastScrollHeight) < 8) {
          lenis.resize();
          return;
        }
        lastScrollHeight = nextHeight;
        lenis.resize();
        ScrollTrigger.refresh();
      }, 160);
    };

    const resizeObserver = new ResizeObserver(refreshScrollMetrics);
    resizeObserver.observe(document.documentElement);

    window.addEventListener("load", refreshScrollMetrics);
    document.addEventListener("load", refreshScrollMetrics, true);

    refreshScrollMetrics();

    return () => {
      clearTimeout(refreshTimer);
      resizeObserver.disconnect();
      window.removeEventListener("load", refreshScrollMetrics);
      document.removeEventListener("load", refreshScrollMetrics, true);
      gsap.ticker.remove(ticker);
      lenis.destroy();
    };
  }, [disableSmooth]);

  return <>{children}</>;
}
