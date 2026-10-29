"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/theme/theme-provider";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ListIcon, UserIcon, XIcon } from "@phosphor-icons/react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, onDarkOutline } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { HeaderContent } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

type HeaderProps = {
  content: HeaderContent;
};

export function Header({ content }: HeaderProps) {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const titleId = useId();
  const { links, clientCta } = content;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setOpen(false);
    closingRef.current = false;
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!open || !panel || !backdrop || closingRef.current) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = gsap.utils.toArray<HTMLElement>("[data-mobile-nav-item]", panel);

    gsap.killTweensOf([backdrop, panel, ...items]);

    if (reduced) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(panel, { x: 0, opacity: 1 });
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    gsap.set(backdrop, { opacity: 0 });
    gsap.set(panel, { x: "110%", opacity: 1 });
    gsap.set(items, { opacity: 0, y: 16 });

    const tl = gsap.timeline();
    tl.to(backdrop, { opacity: 1, duration: 0.28, ease: "power2.out" }, 0)
      .to(panel, { x: 0, duration: 0.48, ease: "power3.out" }, 0.04)
      .to(
        items,
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.05,
          ease: "power3.out",
        },
        0.18,
      );

    return () => {
      tl.kill();
    };
  }, [open]);

  const home = pathname === "/";
  const darkChrome = home && mounted && resolvedTheme === "dark";

  const closeMenu = () => {
    if (closingRef.current || !open) return;

    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !panel || !backdrop) {
      setOpen(false);
      return;
    }

    closingRef.current = true;
    const items = gsap.utils.toArray<HTMLElement>("[data-mobile-nav-item]", panel);
    gsap.killTweensOf([backdrop, panel, ...items]);

    gsap
      .timeline({
        onComplete: () => {
          closingRef.current = false;
          setOpen(false);
        },
      })
      .to(items, {
        opacity: 0,
        y: 8,
        duration: 0.14,
        stagger: 0.02,
        ease: "power2.in",
      })
      .to(panel, { x: "110%", duration: 0.3, ease: "power3.in" }, 0.04)
      .to(backdrop, { opacity: 0, duration: 0.22, ease: "power2.in" }, 0.06);
  };

  const mobileMenu =
    mounted && open
      ? createPortal(
          <div
            className="fixed inset-0 z-[80] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <button
              ref={backdropRef}
              type="button"
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              aria-label="Close menu overlay"
              onClick={closeMenu}
            />

            <div
              ref={panelRef}
              className="absolute inset-y-3 right-3 flex w-[min(88vw,340px)] flex-col overflow-hidden rounded-[28px] border border-border/80 bg-background/95 shadow-[0_28px_70px_rgba(8,18,28,0.28)] backdrop-blur-2xl dark:border-white/10 dark:bg-[#0c1016]/96"
            >
              <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                    Menu
                  </p>
                  <p id={titleId} className="font-display text-lg tracking-tight">
                    Bomak Studios
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close menu"
                  onClick={closeMenu}
                >
                  <XIcon />
                </Button>
              </div>

              <Separator className="mx-4 w-auto opacity-70" />

              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                {links.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname === link.href ||
                        pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={`${link.href}-${link.label}-mobile`}
                      href={link.href}
                      data-mobile-nav-item
                      onClick={closeMenu}
                      className={cn(
                        "group flex items-center justify-between rounded-2xl px-3.5 py-3 text-[15px] font-medium transition duration-300",
                        active
                          ? "bg-primary/12 text-primary"
                          : "text-foreground/90 hover:bg-muted/80 hover:text-foreground",
                      )}
                    >
                      <span className="tracking-wide">{link.label}</span>
                      <span
                        className={cn(
                          "h-px w-5 transition duration-300",
                          active
                            ? "bg-primary"
                            : "bg-transparent group-hover:bg-muted-foreground/50",
                        )}
                      />
                    </Link>
                  );
                })}
              </nav>

              <div data-mobile-nav-item className="space-y-3 px-4 pb-5">
                <Separator className="opacity-70" />
                <Button
                  nativeButton={false}
                  render={<Link href={clientCta.href} onClick={closeMenu} />}
                  className="w-full"
                >
                  <UserIcon data-icon="inline-start" />
                  {clientCta.label}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b backdrop-blur-xl",
          darkChrome
            ? "border-white/10 bg-black/35 text-hero-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            : "glass-panel border-border/70 text-foreground",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
          <BrandLogo priority onDark={darkChrome} />

          <nav className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className={cn(
                  "text-sm tracking-wide transition-colors hover:text-primary",
                  pathname.startsWith(link.href) ? "text-primary" : "opacity-80",
                )}
              >
                {link.label}
              </Link>
            ))}
            <ThemeToggle
              className={cn(
                darkChrome && "text-hero-ink hover:bg-white/10 hover:text-hero-ink",
              )}
            />
            <Button
              nativeButton={false}
              render={<Link href={clientCta.href} />}
              variant="outline"
              size="sm"
              className={cn(darkChrome && onDarkOutline)}
            >
              <UserIcon data-icon="inline-start" />
              {clientCta.label}
            </Button>
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle
              className={cn(
                darkChrome && "text-hero-ink hover:bg-white/10 hover:text-hero-ink",
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "md:hidden",
                darkChrome && "text-hero-ink hover:bg-white/10 hover:text-hero-ink",
              )}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => (open ? closeMenu() : setOpen(true))}
            >
              {open ? <XIcon /> : <ListIcon />}
            </Button>
          </div>
        </div>
      </header>
      {mobileMenu}
    </>
  );
}
