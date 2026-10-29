"use client";

import Link from "next/link";
import { ArrowRightIcon, CameraIcon, SparkleIcon, VideoCameraIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { HomepageContent } from "@/lib/cms/types";

const icons = [CameraIcon, SparkleIcon, VideoCameraIcon];

type ServicePillarsProps = {
  content: HomepageContent["servicesIntro"] & {
    services: HomepageContent["services"];
  };
};

export function ServicePillars({ content }: ServicePillarsProps) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
          {content.eyebrow}
        </p>
        <h2 className="mt-3 max-w-3xl font-display text-4xl md:text-6xl">
          {content.title}
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">{content.body}</p>
      </Reveal>

      <div className="mt-14 grid gap-10 md:grid-cols-3">
        {content.services.map((service, index) => {
          const Icon = icons[index] ?? CameraIcon;
          return (
            <Reveal key={`${service.title}-${index}`} delay={index * 0.08}>
              <div className="group flex h-full flex-col gap-4 border-t border-border pt-6 transition duration-500 hover:-translate-y-1">
                <Icon
                  className="size-8 text-primary transition duration-500 group-hover:scale-110 group-hover:drop-shadow-[0_8px_16px_rgba(0,167,242,0.35)]"
                  weight="duotone"
                />
                <h3 className="font-display text-2xl transition-colors group-hover:text-primary">
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {service.body}
                </p>
                <Button
                  nativeButton={false}
                  render={<Link href={service.href} />}
                  variant="link"
                  className="mt-auto h-auto w-fit px-0"
                >
                  Read more
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
