"use client";

import { useState } from "react";
import Image from "next/image";
import { CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { HomepageContent } from "@/lib/cms/types";

type AboutPulseProps = {
  imageUrl: string;
  content: HomepageContent["aboutPulse"];
};

function splitParagraphs(body: string) {
  return body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function AboutPulse({ imageUrl, content }: AboutPulseProps) {
  const [expanded, setExpanded] = useState(false);
  const paragraphs = splitParagraphs(content.body);
  const preview = paragraphs.slice(0, 1);
  const rest = paragraphs.slice(1);
  const visible = expanded ? paragraphs : preview;
  const canExpand = rest.length > 0;

  return (
    <section className="border-y border-border bg-muted/30">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl md:text-6xl">
            {content.greeting}
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            {visible.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
          </div>
          {canExpand ? (
            <Button
              type="button"
              variant="link"
              className="mt-6 h-auto px-0"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
            >
              {expanded ? (
                <>
                  Show less
                  <CaretUpIcon data-icon="inline-end" />
                </>
              ) : (
                <>
                  Read more
                  <CaretDownIcon data-icon="inline-end" />
                </>
              )}
            </Button>
          ) : null}
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative aspect-[4/5] overflow-hidden bg-muted md:aspect-[5/6]">
            <Image
              src={imageUrl}
              alt="Doubra Jesutofunmi Eshofonie — Bomak Studios"
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
