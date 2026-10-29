"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PortfolioProject } from "@/lib/types";

export function FeaturedWork({ projects }: { projects: PortfolioProject[] }) {
  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-12 px-5 py-24 md:px-8 md:py-32">
      <Reveal>
        <div className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-xs tracking-[0.25em] text-muted-foreground uppercase">
              Selected
            </p>
            <h2 className="font-display text-4xl md:text-6xl">My featured projects</h2>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/portfolio" />}
            variant="link"
            className="hidden md:inline-flex"
          >
            All projects
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal key={project.id} delay={(i % 6) * 0.06}>
            <TiltCard intensity={8}>
              <Link
                href={`/portfolio/${project.slug}`}
                className="group flex flex-col gap-4"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-muted shadow-[0_16px_40px_rgba(0,120,180,0.1)]">
                  <Image
                    src={project.cover_url}
                    alt={project.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-[900ms] ease-out group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70 transition duration-500 group-hover:opacity-90" />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-foreground opacity-0 translate-y-2 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View
                    <ArrowUpRightIcon className="size-3.5" weight="bold" />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl transition-colors group-hover:text-primary">
                    {project.title}
                  </h3>
                  <Badge variant="outline">{project.category}</Badge>
                </div>
              </Link>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
