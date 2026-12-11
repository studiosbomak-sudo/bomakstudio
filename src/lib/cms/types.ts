export type PageContentKey = "homepage" | "header" | "about" | "faq";

export type FaqContent = {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  categories: Array<{
    id: string;
    label: string;
    description: string;
    items: Array<{
      id: string;
      question: string;
      answer: string;
    }>;
  }>;
};

export type NavLink = {
  href: string;
  label: string;
};

export type HeaderContent = {
  links: NavLink[];
  clientCta: {
    label: string;
    href: string;
  };
};

export type HomepageService = {
  title: string;
  body: string;
  href: string;
};

export type HomepageContent = {
  servicesIntro: {
    eyebrow: string;
    title: string;
    body: string;
  };
  services: HomepageService[];
  memories: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    ctaLabel: string;
    ctaHref: string;
  };
  aboutPulse: {
    eyebrow: string;
    greeting: string;
    body: string;
    ctaLabel: string;
    ctaHref: string;
  };
  testimonials: {
    rating: string;
    basedOn: string;
    items: Array<{ name: string; quote: string }>;
  };
  cta: {
    title: string;
    body: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
};

export type AboutPerson = {
  name: string;
  role: string;
  since: string;
  image: string | null;
  bio?: string;
};

export type AboutContent = {
  hero: {
    eyebrow: string;
    title: string;
    image: string;
  };
  welcome: {
    title: string;
    body: string;
  };
  photographer?: {
    eyebrow: string;
    title: string;
    body: string;
    image: string;
  };
  story: {
    title: string;
    body: string;
    image: string;
  };
  leads: AboutPerson[];
  team: Array<{
    name: string;
    role: string;
    since: string;
    image: string | null;
  }>;
  approachIntro: string;
  approach: Array<{
    step: string;
    title: string;
    body: string;
  }>;
  values: Array<{
    title: string;
    body: string;
  }>;
  closing: {
    title: string;
    body: string;
  };
};
