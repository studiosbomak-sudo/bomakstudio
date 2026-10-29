"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/theme/theme-provider";
import { useEffect, useState } from "react";
import { ListIcon, UserIcon, XIcon } from "@phosphor-icons/react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, onDarkOutline } from "@/components/ui/button";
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
  const { links, clientCta } = content;

  useEffect(() => setMounted(true), []);

  const home = pathname === "/";
  const darkChrome = home && mounted && resolvedTheme === "dark";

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
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <XIcon /> : <ListIcon />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background/95 px-5 py-6 text-foreground backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={`${link.href}-${link.label}-mobile`}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-display text-2xl"
              >
                {link.label}
              </Link>
            ))}
            <Button
              nativeButton={false}
              render={<Link href={clientCta.href} onClick={() => setOpen(false)} />}
            >
              <UserIcon data-icon="inline-start" />
              {clientCta.label}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
