import type { MetadataRoute } from "next";
import { getBlogPosts, getPortfolioProjects } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [projects, posts] = await Promise.all([
    getPortfolioProjects(),
    getBlogPosts(),
  ]);

  const staticRoutes = ["", "/portfolio", "/services", "/blog", "/about", "/contact"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
    }),
  );

  return [
    ...staticRoutes,
    ...projects.map((p) => ({
      url: `${base}/portfolio/${p.slug}`,
      lastModified: new Date(p.created_at),
    })),
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.published_at ?? p.created_at),
    })),
  ];
}
