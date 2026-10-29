"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PortfolioProject } from "@/lib/types";

type PortfolioGalleryProps = {
  projects: PortfolioProject[];
  categories: string[];
};

export function PortfolioGallery({
  projects = [],
  categories = ["All"],
}: PortfolioGalleryProps) {
  const [active, setActive] = useState("All");

  const visible = useMemo(() => {
    const filtered =
      active === "All"
        ? projects
        : projects.filter((project) => project.category === active);

    const seen = new Set<string>();
    return filtered.filter((project) => {
      if (!project.cover_url || seen.has(project.cover_url)) return false;
      seen.add(project.cover_url);
      return true;
    });
  }, [active, projects]);

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-2">
        {categories.map((category) => {
          const selected = active === category;
          return (
            <Button
              key={category}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              aria-pressed={selected}
              onClick={() => setActive(category)}
            >
              {category}
            </Button>
          );
        })}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <Link
            key={project.id}
            href={`/portfolio/${project.slug}`}
            className="group block"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-muted">
              <Image
                src={project.cover_url}
                alt={project.title}
                fill
                unoptimized
                className="object-cover transition duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{project.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {project.excerpt}
                </p>
              </div>
              <Badge variant="secondary">{project.category}</Badge>
            </div>
          </Link>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-12 text-sm text-muted-foreground">
          No series in this category yet.
        </p>
      )}
    </>
  );
}
