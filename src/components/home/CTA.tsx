"use client";

import Link from "next/link";
import { ChatCircleIcon, InstagramLogoIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { HomepageContent } from "@/lib/cms/types";

type CTAProps = {
  content: HomepageContent["cta"];
};

export function CTA({ content }: CTAProps) {
  return (
    <section>
      <Separator />
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-24 text-center md:px-8 md:py-32">
        <Reveal>
          <div className="flex flex-col items-center gap-6">
            <h2 className="font-display text-4xl md:text-7xl">{content.title}</h2>
            <p className="max-w-lg text-muted-foreground">{content.body}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                nativeButton={false}
                render={<Link href={content.primaryHref} />}
                size="lg"
              >
                <ChatCircleIcon data-icon="inline-start" />
                {content.primaryLabel}
              </Button>
              <Button
                nativeButton={false}
                render={<Link href={content.secondaryHref} />}
                size="lg"
                variant="outline"
              >
                <InstagramLogoIcon data-icon="inline-start" />
                {content.secondaryLabel}
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
