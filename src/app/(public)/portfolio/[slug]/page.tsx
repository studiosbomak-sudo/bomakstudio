import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectGallery } from "@/components/portfolio/ProjectGallery";
import {
  getPortfolioBySlug,
  getPortfolioMedia,
  getPortfolioProjects,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = await getPortfolioBySlug(slug);
  return {
    title: project?.title ?? "Project",
    description: project?.excerpt ?? undefined,
  };
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getPortfolioBySlug(slug);
  if (!project) notFound();

  const [media, others] = await Promise.all([
    getPortfolioMedia(project.id, project.slug),
    getPortfolioProjects().then((projects) =>
      projects.filter((item) => item.slug !== slug).slice(0, 3),
    ),
  ]);

  // Hero already shows the cover — gallery only lists unique remaining frames.
  const gallery = (() => {
    const seen = new Set<string>([project.cover_url].filter(Boolean) as string[]);
    const urls: string[] = [];
    for (const item of media) {
      if (!item.url || seen.has(item.url)) continue;
      seen.add(item.url);
      urls.push(item.url);
    }
    return urls;
  })();

  return (
    <article className="pb-24 pt-28 md:pt-36">
      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <Image
          src={project.cover_url}
          alt={project.title}
          fill
          priority
          unoptimized
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/55 to-transparent dark:from-black/70 dark:via-black/25 dark:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-10 md:px-8">
          <p className="text-ink-muted text-xs uppercase tracking-[0.25em] dark:text-white/70">
            {project.category}
          </p>
          <h1 className="mt-2 font-display text-5xl text-foreground md:text-7xl dark:text-white">
            {project.title}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <Reveal>
          <p className="text-xl text-muted-foreground">{project.excerpt}</p>
          <p className="mt-8 whitespace-pre-line leading-relaxed">{project.body}</p>
        </Reveal>
      </div>

      {gallery.length > 0 && (
        <ProjectGallery
          images={gallery}
          title={project.title}
          category={project.category}
        />
      )}

      {others.length > 0 && (
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="font-display text-3xl">More work</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {others.map((item) => (
              <Link key={item.id} href={`/portfolio/${item.slug}`} className="group">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={item.cover_url}
                    alt={item.title}
                    fill
                    className="object-cover transition group-hover:scale-105"
                    sizes="33vw"
                  />
                </div>
                <p className="mt-3 font-display text-xl">{item.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
