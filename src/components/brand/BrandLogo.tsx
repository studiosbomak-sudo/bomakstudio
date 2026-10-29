"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  href?: string;
  className?: string;
  markOnly?: boolean;
  priority?: boolean;
  onDark?: boolean;
};

export function BrandLogo({
  href = "/",
  className,
  markOnly = false,
  priority = false,
  onDark = false,
}: BrandLogoProps) {
  const content = (
    <span className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative overflow-hidden rounded-md shadow-[0_0_0_1px_rgba(0,167,242,0.22),0_10px_28px_rgba(0,167,242,0.22)] transition duration-500 group-hover:shadow-[0_0_0_1px_rgba(0,167,242,0.4),0_14px_34px_rgba(0,167,242,0.32)]">
        <span className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-white/30 via-transparent to-transparent" />
        <Image
          src="/brand/bomak-logo.png"
          alt="Bomak Studios"
          width={markOnly ? 36 : 44}
          height={markOnly ? 36 : 44}
          priority={priority}
          className={cn(
            "block bg-black object-contain",
            markOnly ? "size-9" : "size-10 md:size-11",
          )}
        />
      </span>
      {!markOnly && (
        <span className="font-display text-lg tracking-tight md:text-xl">
          <span className={onDark ? "text-hero-ink" : "text-foreground"}>Bomak</span>{" "}
          <span className="bg-gradient-to-r from-[#33bcff] via-primary to-[#0086c7] bg-clip-text text-transparent">
            Studios
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex" aria-label="Bomak Studios home">
      {content}
    </Link>
  );
}
