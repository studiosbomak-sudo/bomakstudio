import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { HomepageContent } from "@/lib/cms/types";

type AboutPulseProps = {
  imageUrl: string;
  content: HomepageContent["aboutPulse"];
};

function firstParagraph(body: string) {
  return (
    body
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .find(Boolean) ?? body
  );
}

export function AboutPulse({ imageUrl, content }: AboutPulseProps) {
  const preview = firstParagraph(content.body);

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
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            {preview}
          </p>
          <Button
            nativeButton={false}
            render={<Link href={content.ctaHref} />}
            variant="link"
            className="mt-6 h-auto px-0"
          >
            {content.ctaLabel}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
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
