"use client";

import Link from "next/link";
import {
  EnvelopeSimpleIcon,
  InstagramLogoIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { SiteSettings } from "@/lib/types";
import { Button, onDarkOutline } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden bg-surface-ink/85 text-foreground dark:bg-surface-ink/80 dark:text-hero-ink">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(700px 280px at 15% 0%, rgba(0,167,242,0.18), transparent 60%)",
        }}
      />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-3 md:px-8">
        <div className="flex flex-col gap-4">
          <BrandLogo />
          <p className="text-ink-soft max-w-xs text-sm">{settings.tagline}</p>
          {settings.instagram && (
            <Button
              nativeButton={false}
              render={<Link href={settings.instagram} target="_blank" rel="noreferrer" />}
              variant="outline"
              size="sm"
              className={cn("mt-1 w-fit", onDarkOutline)}
            >
              <InstagramLogoIcon data-icon="inline-start" />
              Instagram
            </Button>
          )}
        </div>
        <div className="text-ink-soft flex flex-col gap-3 text-sm">
          <a
            href={`mailto:${settings.email}`}
            className="inline-flex items-center gap-2 hover:text-primary"
          >
            <EnvelopeSimpleIcon className="size-4 shrink-0 text-primary" />
            {settings.email}
          </a>
          <p className="inline-flex items-start gap-2">
            <PhoneIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{settings.phone}</span>
          </p>
          <p className="inline-flex items-start gap-2">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{settings.address}</span>
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/portfolio" className="hover:text-primary">
            Portfolio
          </Link>
          <Link href="/services" className="hover:text-primary">
            Book a package
          </Link>
          <Link href="/about" className="hover:text-primary">
            About
          </Link>
          <Link href="/faq" className="hover:text-primary">
            FAQ
          </Link>
          <Link href="/dashboard" className="hover:text-primary">
            Client dashboard
          </Link>
        </div>
      </div>
      <Separator className="relative bg-border dark:bg-white/10" />
      <div className="text-ink-muted relative px-5 py-5 text-center text-xs md:px-8">
        © {new Date().getFullYear()} {settings.studio_name}. All rights reserved.
      </div>
    </footer>
  );
}
