"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArticleIcon,
  CreditCardIcon,
  EnvelopeSimpleIcon,
  GearSixIcon,
  HouseIcon,
  ImagesIcon,
  InfoIcon,
  ListIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  KeyIcon,
  PackageIcon,
  QuestionIcon,
  ReceiptIcon,
  SparkleIcon,
  SquaresFourIcon,
  TextAlignLeftIcon,
  UploadSimpleIcon,
  UsersIcon,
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

type NavLink = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; weight?: "duotone" | "regular" | "bold" }>;
};

type NavGroup = {
  label: string;
  links: NavLink[];
};

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    links: [{ href: "/admin", label: "Overview", icon: SquaresFourIcon }],
  },
  {
    label: "Site",
    links: [
      { href: "/admin/homepage", label: "Homepage", icon: HouseIcon },
      { href: "/admin/header", label: "Header & nav", icon: ListIcon },
      { href: "/admin/about", label: "About", icon: InfoIcon },
      { href: "/admin/faq", label: "FAQ", icon: QuestionIcon },
    ],
  },
  {
    label: "Content",
    links: [
      { href: "/admin/portfolio", label: "Portfolio", icon: ImagesIcon },
      { href: "/admin/blog", label: "Blog", icon: ArticleIcon },
      { href: "/admin/updates", label: "Updates", icon: MegaphoneIcon },
    ],
  },
  {
    label: "Business",
    links: [
      { href: "/admin/orders", label: "Orders", icon: ReceiptIcon },
      { href: "/admin/deliveries", label: "Deliveries", icon: UploadSimpleIcon },
      { href: "/admin/inbox", label: "Inbox", icon: EnvelopeSimpleIcon },
    ],
  },
  {
    label: "Access",
    links: [
      { href: "/admin/users", label: "Users", icon: UsersIcon },
      { href: "/admin/auth", label: "Social sign-in", icon: KeyIcon },
    ],
  },
  {
    label: "Commerce",
    links: [
      { href: "/admin/packages", label: "Packages", icon: PackageIcon },
      { href: "/admin/stripe", label: "Stripe", icon: CreditCardIcon },
      { href: "/admin/settings", label: "Settings", icon: GearSixIcon },
    ],
  },
];

const quickLinks = [
  { href: "/admin/deliveries", label: "Deliveries" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/inbox", label: "Inbox" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initialsFrom(email: string) {
  const local = email.split("@")[0] || "AD";
  return local.slice(0, 2).toUpperCase();
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-5">
      {navGroups.map((group, groupIndex) => (
        <div
          key={group.label}
          className="studio-nav-group space-y-1"
          style={{ animationDelay: `${groupIndex * 40}ms` }}
        >
          <p className="px-3 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.links.map((link) => {
              const Icon = link.icon;
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onNavigate}
                  data-active={active}
                  className={cn(
                    "studio-nav-item group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm",
                    active
                      ? "pl-5"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-xl transition duration-300",
                      active
                        ? "bg-primary text-primary-foreground shadow-[0_8px_18px_rgba(0,167,242,0.35)]"
                        : "bg-muted/80 text-foreground/75 group-hover:bg-muted",
                    )}
                  >
                    <Icon
                      className="size-4"
                      weight={active ? "duotone" : "regular"}
                    />
                  </span>
                  <span className="truncate font-medium">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({
  children,
  email,
  supabaseOk,
  stripeLabel,
}: {
  children: React.ReactNode;
  email: string;
  supabaseOk: boolean;
  stripeLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const initials = initialsFrom(email);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="admin-shell studio-shell relative min-h-svh bg-transparent text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-10 admin-shell-glow" aria-hidden />
      <div
        className="studio-orb pointer-events-none fixed -left-20 top-16 -z-10 size-64 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="studio-orb studio-orb-delay pointer-events-none fixed right-0 top-32 -z-10 size-80 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />

      <div className="mx-auto flex min-h-svh max-w-[1480px] items-start gap-4 p-3 sm:p-4 lg:gap-5 lg:p-5">
        <aside className="studio-sidebar sticky top-3 hidden h-[calc(100svh-1.5rem)] w-[300px] shrink-0 flex-col self-start overflow-hidden rounded-[28px] sm:top-4 lg:top-5 lg:flex lg:h-[calc(100svh-2.5rem)]">
          <div className="flex items-center gap-3 px-5 pb-2 pt-5">
            <BrandLogo href="/admin" markOnly />
            <div className="min-w-0 leading-tight">
              <p className="font-display text-lg tracking-tight">Studio Control</p>
              <p className="text-[11px] text-muted-foreground">Bomak admin home</p>
            </div>
          </div>

          <div className="mx-4 mt-3 rounded-2xl bg-primary/8 px-3 py-3">
            <div className="flex items-center gap-2 text-primary">
              <SparkleIcon className="size-4" weight="duotone" />
              <p className="text-xs font-medium">Command center</p>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Content, bookings, inbox, and commerce in one calm space.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-border/80 bg-background/60 px-2.5 py-1 text-[10px] text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <NavLinks pathname={pathname} />
          </div>

          <div className="space-y-3 px-4 pb-4">
            <Separator />
            <div className="rounded-2xl border border-border/70 bg-background/45 p-3">
              <div className="flex items-center gap-3">
                <Avatar size="lg">
                  <AvatarFallback className="bg-primary/15 font-medium text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={email}>
                    {email}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Admin access</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge variant={supabaseOk ? "default" : "secondary"}>
                  Supabase {supabaseOk ? "ready" : "off"}
                </Badge>
                <Badge variant="outline">Stripe {stripeLabel}</Badge>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="studio-sidebar sticky top-3 z-20 mb-4 flex h-16 shrink-0 items-center justify-between gap-3 rounded-[24px] px-3 sm:top-4 sm:px-4 lg:top-5">
            <div className="flex min-w-0 items-center gap-2">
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
                <BrandLogo href="/admin" markOnly />
              </div>
              <div className="hidden min-w-0 items-center gap-2 rounded-full border border-border/70 bg-background/50 px-3 py-2 text-sm text-muted-foreground md:flex">
                <MagnifyingGlassIcon className="size-4 shrink-0" />
                <span className="truncate">Jump to site, content, or commerce…</span>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/"
                className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                View site
              </Link>
              <Link
                href="/dashboard"
                className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground md:inline-flex"
              >
                Client view
              </Link>
              <ThemeToggle />
              <SignOutButton />
            </div>
          </header>

          <main className="min-w-0 flex-1 rounded-[28px] border border-border/50 bg-card/55 p-4 shadow-[0_20px_50px_rgba(8,18,28,0.04)] backdrop-blur-md sm:p-6 lg:p-8">
            <div key={pathname} className="admin-page-enter">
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
          <aside className="admin-drawer studio-sidebar absolute inset-y-3 left-3 flex w-[min(88vw,320px)] flex-col overflow-hidden rounded-[28px]">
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
            <div className="mx-4 mb-3 rounded-2xl bg-primary/8 px-3 py-3">
              <p className="text-xs font-medium text-primary">Quick jumps</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-border/80 bg-background/60 px-2.5 py-1 text-[10px] text-muted-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            </div>
            <div className="space-y-2 px-4 pb-4 text-xs text-muted-foreground">
              <p className="truncate font-medium text-foreground">{email}</p>
              <p>Supabase · {supabaseOk ? "ready" : "missing"}</p>
              <p>Stripe · {stripeLabel}</p>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
