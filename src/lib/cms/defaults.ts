import {
  aboutApproach,
  aboutApproachIntro,
  aboutClosing,
  aboutHero,
  aboutLeads,
  aboutStory,
  aboutTeam,
  aboutValues,
  aboutWelcome,
} from "@/lib/about-content";
import {
  homeAbout,
  homeMemories,
  homeServices,
  homeTestimonials,
} from "@/lib/home-content";
import { faqCategories, faqHero } from "@/lib/faq-content";
import type {
  AboutContent,
  FaqContent,
  HeaderContent,
  HomepageContent,
} from "@/lib/cms/types";

export const defaultHeaderContent: HeaderContent = {
  links: [
    { href: "/portfolio", label: "Work" },
    { href: "/services", label: "Services" },
    { href: "/blog", label: "Journal" },
    { href: "/about", label: "About" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ],
  clientCta: {
    label: "Client",
    href: "/login",
  },
};

export const defaultHomepageContent: HomepageContent = {
  servicesIntro: {
    eyebrow: "Our services",
    title: "Capturing beauty photos",
    body: "Let’s see more services we are providing for your beautiful moments.",
  },
  services: homeServices.map((s) => ({ ...s })),
  memories: {
    eyebrow: homeMemories.eyebrow,
    title: homeMemories.title,
    paragraphs: [...homeMemories.paragraphs],
    ctaLabel: "Explore my portfolio",
    ctaHref: "/portfolio",
  },
  aboutPulse: {
    eyebrow: "Studio",
    greeting: homeAbout.greeting,
    body: homeAbout.body,
    ctaLabel: "Read more",
    ctaHref: "/about#doubra",
  },
  testimonials: {
    rating: homeTestimonials.rating,
    basedOn: homeTestimonials.basedOn,
    items: homeTestimonials.items.map((item) => ({ ...item })),
  },
  cta: {
    title: "Elegance in every detail.",
    body: "Bomak Studios is built to help you leave a lasting impression—through portraits, weddings, events, and every moment worth keeping.",
    primaryLabel: "Start a conversation",
    primaryHref: "/contact",
    secondaryLabel: "@bomakstudios",
    secondaryHref: "https://www.instagram.com/bomakstudios",
  },
};

export const defaultAboutContent: AboutContent = {
  hero: { ...aboutHero },
  welcome: { ...aboutWelcome },
  photographer: {
    eyebrow: "Studio",
    title: "Hello!",
    body: homeAbout.body,
    image: "/about/doubra-camera.jpg",
  },
  story: { ...aboutStory },
  leads: aboutLeads.map((lead) => ({ ...lead })),
  team: aboutTeam.map((member) => ({ ...member })),
  approachIntro: aboutApproachIntro,
  approach: aboutApproach.map((step) => ({ ...step })),
  values: aboutValues.map((value) => ({ ...value })),
  closing: { ...aboutClosing },
};

export const defaultFaqContent: FaqContent = {
  hero: { ...faqHero },
  categories: faqCategories.map((category) => ({
    ...category,
    items: category.items.map((item) => ({ ...item })),
  })),
};
