"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/theme/theme-provider";
import { useEffect, useRef, useState } from "react";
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
  const { links, clientCta } = content;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setOpen(false);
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
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!open || !panel || !backdrop) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = gsap.utils.toArray<HTMLElement>("[data-mobile-nav-item]", panel);

    if (reduced) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(panel, { xPercent: 0, opacity: 1 });
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    gsap.set(backdrop, { opacity: 0 });
    gsap.set(panel, { xPercent: 108, opacity: 1 });
    gsap.set(items, { opacity: 0, y: 18 });

    const tl = gsap.timeline();
    tl.to(backdrop, { opacity: 1, duration: 0.35, ease: "power2.out" })
      .to(
        panel,
        { xPercent: 0, duration: 0.55, ease: "power4.out" },
        0.05,
      )
      .to(
        items,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          ease: "power3.out",
        },
        0.22,
      );

    return () => {
      tl.kill();
    };
  }, [open]);

  const home = pathname === "/";
  const darkChrome = home && mounted && resolvedTheme === "dark";

  const closeMenu = () => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !panel || !backdrop) {
      setOpen(false);
      return;
    }

    const items = gsap.utils.toArray<HTMLElement>("[data-mobile-nav-item]", panel);
    const tl = gsap.timeline({
      onComplete: () => setOpen(false),
    });
    tl.to(items, {
      opacity: 0,
      y: 10,
      duration: 0.18,
      stagger: 0.03,
      ease: "power2.in",
    })
      .to(
        panel,
        { xPercent: 108, duration: 0.35, ease: "power3.in" },
        0.05,
      )
      .to(backdrop, { opacity: 0, duration: 0.28, ease: "power2.in" }, 0.08);
  };

  return (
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
            className={cn(darkChrome && "text-hero-ink hover:bg-white/10 hover:text-hero-ink")}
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
            className={cn(darkChrome && "text-hero-ink hover:bg-white/10 hover:text-hero-ink")}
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

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <button
            ref={backdropRef}
            type="button"
            className="absolute inset-0 bg-background/70 backdrop-blur-md"
            aria-label="Close menu overlay"
            onClick={closeMenu}
          />

          <div
            ref={panelRef}
            className="absolute inset-y-3 right-3 flex w-[min(86vw,320px)] flex-col overflow-hidden rounded-[24px] border border-border/70 bg-card/92 shadow-[0_24px_60px_rgba(8,18,28,0.18)] backdrop-blur-xl dark:bg-[rgba(12,16,22,0.92)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between px-4 pb-2 pt-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  Navigate
                </p>
                <p className="font-display text-lg tracking-tight">Bomak Studios</p>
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

            <Separator className="mx-4 w-auto" />

            <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
              {links.map((link, index) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={`${link.href}-${link.label}-mobile`}
                    href={link.href}
                    data-mobile-nav-item
                    data-active={active}
                    onClick={closeMenu}
                    style={{ animationDelay: `${index * 40}ms` }}
                    className={cn(
                      "group flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-medium transition duration-300",
                      active
                        ? "bg-primary/12 text-primary"
                        : "text-foreground/85 hover:bg-muted/70 hover:text-foreground",
                    )}
                  >
                    <span className="tracking-wide">{link.label}</span>
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition",
                        active
                          ? "bg-primary shadow-[0_0_12px_rgba(0,167,242,0.65)]"
                          : "bg-transparent group-hover:bg-muted-foreground/40",
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div data-mobile-nav-item className="space-y-3 px-4 pb-4">
              <Separator />
              <Button
                nativeButton={false}
                render={<Link href={clientCta.href} onClick={closeMenu} />}
                className="w-full"
              >
                <UserIcon data-icon="inline-start" />
                {clientCta.label}
              </Button>
              <p className="px-1 text-center text-[11px] text-muted-foreground">
                Photography · Cambridge
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
