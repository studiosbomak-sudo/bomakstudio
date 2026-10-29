import { Reveal } from "@/components/motion/Reveal";
import { PortfolioGallery } from "@/components/portfolio/PortfolioGallery";
import { getPortfolioProjects } from "@/lib/content";

export const metadata = {
  title: "Portfolio",
};

export default async function PortfolioPage() {
  const projects = await getPortfolioProjects();
  const categories = [
    "All",
    ...Array.from(new Set(projects.map((project) => project.category))),
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Archive</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl">Portfolio</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Browse each series by category, then open one for the full set of frames.
        </p>
      </Reveal>

      <PortfolioGallery projects={projects} categories={categories} />
    </div>
  );
}
