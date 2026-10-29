"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { HomepageContent } from "@/lib/cms/types";

type MemoriesProps = {
  imageUrl: string;
  content: HomepageContent["memories"];
};

export function Memories({ imageUrl, content }: MemoriesProps) {
  return (
    <section className="ink-panel">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            <Image
              src={imageUrl}
              alt="Couple portrait from Bomak Studios"
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <p className="text-ink-muted text-xs uppercase tracking-[0.25em]">
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl text-foreground md:text-6xl dark:text-hero-ink">
            {content.title}
          </h2>
          <div className="text-ink-soft mt-8 space-y-5 text-base leading-relaxed">
            {content.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <Button
            nativeButton={false}
            render={<Link href={content.ctaHref} />}
            className="mt-10"
            size="lg"
          >
            {content.ctaLabel}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
