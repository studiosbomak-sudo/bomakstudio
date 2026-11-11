"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarPlusIcon,
  HouseIcon,
  ImagesIcon,
  PackageIcon,
  SparkleIcon,
  TextAlignLeftIcon,
  UserCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string; weight?: "duotone" | "regular" | "bold" }>;
};

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Home",
    hint: "Updates & welcome",
    icon: HouseIcon,
  },
  {
    href: "/dashboard/orders",
    label: "Orders",
    hint: "Bookings & status",
    icon: PackageIcon,
  },
  {
    href: "/dashboard/galleries",
    label: "My downloads",
    hint: "Photos & video",
    icon: ImagesIcon,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    hint: "Your details",
    icon: UserCircleIcon,
  },
  {
    href: "/services",
    label: "Book a session",
    hint: "Explore packages",
    icon: CalendarPlusIcon,
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/services") return pathname.startsWith("/services");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initialsFrom(name?: string | null, email?: string | null) {
  const source = (name || email || "BS").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1.5">
      {navItems.map((item, index) => {
        const Icon = item.icon;
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            data-active={active}
            className={cn(
              "studio-nav-item studio-nav-group flex items-center gap-3 rounded-2xl px-3 py-3",
              active ? "pl-5" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
            style={{ animationDelay: `${index * 45}ms` }}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl transition duration-300",
                active
                  ? "bg-primary text-primary-foreground shadow-[0_8px_20px_rgba(0,167,242,0.35)]"
                  : "bg-muted text-foreground/80",
              )}
            >
              <Icon className="size-4" weight={active ? "duotone" : "regular"} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-foreground">
                {item.label}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {item.hint}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  children,
  name,
  email,
  demoMode,
}: {
  children: React.ReactNode;
  name?: string | null;
  email?: string | null;
  demoMode?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const displayName = name || "Client";
  const initials = initialsFrom(name, email);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="studio-shell relative min-h-svh bg-transparent text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-10 studio-shell-glow" aria-hidden />
      <div
        className="studio-orb pointer-events-none fixed -left-16 top-24 -z-10 size-56 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="studio-orb studio-orb-delay pointer-events-none fixed -right-10 top-40 -z-10 size-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />

      <div className="mx-auto flex min-h-svh max-w-[1400px] items-start gap-4 p-3 sm:p-4 lg:gap-5 lg:p-5">
        <aside className="studio-sidebar sticky top-3 hidden h-[calc(100svh-1.5rem)] w-[288px] shrink-0 flex-col self-start overflow-hidden rounded-[28px] sm:top-4 lg:top-5 lg:flex lg:h-[calc(100svh-2.5rem)]">
          <div className="flex items-center gap-3 px-5 pb-2 pt-5">
            <BrandLogo href="/dashboard" markOnly />
            <div className="min-w-0 leading-tight">
              <p className="font-display text-lg tracking-tight">Your studio</p>
              <p className="truncate text-[11px] text-muted-foreground">
                Bomak client space
              </p>
            </div>
          </div>

          <div className="mx-4 mt-3 rounded-2xl bg-primary/8 px-3 py-3">
            <div className="flex items-center gap-2 text-primary">
              <SparkleIcon className="size-4" weight="duotone" />
              <p className="text-xs font-medium">Welcome home</p>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Updates, bookings, and profile — soft and simple.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Navigate
            </p>
            <SidebarNav pathname={pathname} />
          </div>

          <div className="space-y-3 px-4 pb-4">
            <Separator />
            {demoMode ? (
              <Badge variant="secondary" className="w-full justify-center">
                Demo mode
              </Badge>
            ) : null}
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/50 p-3">
              <Avatar size="lg">
                <AvatarFallback className="bg-primary/15 font-medium text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{displayName}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {email || "Signed in"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <ThemeToggle className="flex-1" />
              <SignOutButton className="flex-1" />
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="studio-sidebar sticky top-3 z-20 mb-4 flex h-16 shrink-0 items-center justify-between gap-3 rounded-[24px] px-3 sm:top-4 sm:px-4 lg:top-5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <XIcon /> : <TextAlignLeftIcon />}
              </Button>
              <div className="lg:hidden">
                <BrandLogo href="/dashboard" markOnly />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-muted-foreground">Client dashboard</p>
                <p className="font-display text-base leading-none tracking-tight">
                  Hello, {displayName.split(" ")[0]}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                nativeButton={false}
                render={<Link href="/services" />}
                size="sm"
                className="hidden sm:inline-flex"
              >
                <CalendarPlusIcon data-icon="inline-start" />
                Book
              </Button>
              <div className="lg:hidden">
                <ThemeToggle />
              </div>
              <div className="lg:hidden">
                <SignOutButton />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 rounded-[28px] border border-border/50 bg-card/55 p-4 shadow-[0_20px_50px_rgba(8,18,28,0.04)] backdrop-blur-md sm:p-6 lg:p-8">
            <div key={pathname} className="studio-page-enter">
              {children}
            </div>
          </main>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            aria-label="Close menu overlay"
            onClick={() => setOpen(false)}
          />
          <aside className="studio-drawer studio-sidebar absolute inset-y-3 left-3 flex w-[min(88vw,320px)] flex-col overflow-hidden rounded-[28px]">
            <div className="flex items-center justify-between px-4 pb-2 pt-4">
              <p className="font-display text-lg">Menu</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <XIcon />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <SidebarNav pathname={pathname} onNavigate={() => setOpen(false)} />
            </div>
            <div className="space-y-3 px-4 pb-4">
              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/50 p-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/15 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{displayName}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {email || "Signed in"}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
