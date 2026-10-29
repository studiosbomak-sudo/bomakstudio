import { AboutPulse } from "@/components/home/AboutPulse";
import { CTA } from "@/components/home/CTA";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { Memories } from "@/components/home/Memories";
import { ServicePillars } from "@/components/home/ServicePillars";
import { ServicesTeaser } from "@/components/home/ServicesTeaser";
import { Testimonials } from "@/components/home/Testimonials";
import {
  getHomepageContent,
  getPortfolioProjects,
  getServicePackages,
  getSiteSettings,
} from "@/lib/content";

export default async function HomePage() {
  const [settings, projects, packages, home] = await Promise.all([
    getSiteSettings(),
    getPortfolioProjects(),
    getServicePackages(),
    getHomepageContent(),
  ]);

  const cover =
    projects.find((project) => project.slug === "portrait")?.cover_url ??
    projects[0]?.cover_url ??
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=2000&q=80";

  const heroImages = Array.from(
    new Set(
      [
        ...projects.filter((project) => project.featured).map((project) => project.cover_url),
        ...projects.map((project) => project.cover_url),
      ].filter(Boolean),
    ),
  ).slice(0, 8);

  const memoriesImage =
    projects.find((project) => project.slug === "pre-wedding")?.cover_url ??
    projects.find((project) => project.slug === "wedding")?.cover_url ??
    cover;

  const aboutImage =
    projects.find((project) => project.slug === "portrait")?.cover_url ?? cover;

  return (
    <>
      <Hero tagline={settings.tagline} images={heroImages} />
      <ServicePillars
        content={{
          ...home.servicesIntro,
          services: home.services,
        }}
      />
      <Memories imageUrl={memoriesImage} content={home.memories} />
      <FeaturedWork projects={projects} />
      <AboutPulse imageUrl={aboutImage} content={home.aboutPulse} />
      <Testimonials content={home.testimonials} />
      <ServicesTeaser packages={packages} />
      <CTA content={home.cta} />
    </>
  );
}
