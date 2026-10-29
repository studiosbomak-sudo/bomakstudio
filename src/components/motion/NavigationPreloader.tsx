"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Preloader } from "@/components/motion/Preloader";

type NavigationPreloaderProps = {
  studioName?: string;
};

function isInternalNavigation(anchor: HTMLAnchorElement) {
  if (anchor.hasAttribute("download")) return false;
  if (anchor.target && anchor.target !== "_self") return false;

  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;

  const nextPath = `${url.pathname}${url.search}`;
  const currentPath = `${window.location.pathname}${window.location.search}`;
  return nextPath !== currentPath;
}

export function NavigationPreloader({
  studioName = "Bomak Studios",
}: NavigationPreloaderProps) {
  const pathname = usePathname();
  const [playId, setPlayId] = useState(0);
  const [visible, setVisible] = useState(true);
  const lastPathRef = useRef(pathname);
  const visibleRef = useRef(true);

  const showLoader = useEffectEvent(() => {
    visibleRef.current = true;
    setVisible(true);
    setPlayId((id) => id + 1);
  });

  const hideLoader = useEffectEvent(() => {
    visibleRef.current = false;
    setVisible(false);
  });

  useEffect(() => {
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;
    // Cover hard navigations / back-forward. Link clicks already showed the loader.
    if (!visibleRef.current) {
      showLoader();
    }
  }, [pathname, showLoader]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isInternalNavigation(anchor)) return;
      if (event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) {
        return;
      }

      showLoader();
    };

    document.addEventListener("click", onPointerDown, true);
    return () => document.removeEventListener("click", onPointerDown, true);
  }, [showLoader]);

  if (!visible) return null;

  return (
    <Preloader
      key={playId}
      studioName={studioName}
      onComplete={hideLoader}
    />
  );
}
