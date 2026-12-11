import type {
  BlogPost,
  PortfolioProject,
  ServicePackage,
  SiteSettings,
  StudioUpdate,
} from "@/lib/types";

export const siteSettings: SiteSettings = {
  id: 1,
  studio_name: "Bomak Studios",
  tagline: "Beats Imagination",
  about_blurb:
    "My name is Doubra Jesutofunmi Eshofonie, and I am a passionate portrait photographer originally from Nigeria, now proudly based in Cambridge, in the East of England. Photography is more than just a profession to me; it is a passion, a creative language, and a beautiful way of telling stories that words sometimes cannot fully express.",
  email: "bomakstudios@gmail.com",
  phone: "+44 07983 746876 · +234 0703 370 9418 · +234 0805 293 5192",
  address:
    "Cambridge, Cambridgeshire, United Kingdom · Mon–Sat 9:00–18:00 · Sunday on request",
  instagram: "https://www.instagram.com/bomakstudios",
  twitter: "https://x.com/bomakstudios",
  last_webhook_at: null,
  announcement_popup_enabled: false,
};

export const portfolioProjects: PortfolioProject[] = [
  {
    "id": "1",
    "title": "Portrait",
    "slug": "portrait",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-67.jpg",
    "category": "Portrait",
    "excerpt": "Timeless portraits that hold presence, character, and quiet detail.",
    "body": "Studio and location portrait sessions shaped around lighting, expression, and the story each subject brings.",
    "published": true,
    "featured": true,
    "created_at": "2024-11-01T10:00:00+00:00"
  },
  {
    "id": "2",
    "title": "Wedding",
    "slug": "wedding",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n3.jpg",
    "category": "Wedding",
    "excerpt": "Wedding days told through gesture, light, and genuine emotion.",
    "body": "From quiet preparation to the celebration floor, coverage that protects the mood of the day.",
    "published": true,
    "featured": true,
    "created_at": "2024-10-15T10:00:00+00:00"
  },
  {
    "id": "3",
    "title": "Pre Wedding",
    "slug": "pre-wedding",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-17.jpg",
    "category": "Pre Wedding",
    "excerpt": "Engagement and pre-wedding frames made for connection.",
    "body": "Relaxed sessions that document chemistry before the wedding day arrives.",
    "published": true,
    "featured": true,
    "created_at": "2024-10-01T10:00:00+00:00"
  },
  {
    "id": "4",
    "title": "Product",
    "slug": "product",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-5.jpg",
    "category": "Product",
    "excerpt": "Product imagery with clarity, craft, and commercial polish.",
    "body": "Still and lifestyle product work for brands that need images ready for campaign and catalogue.",
    "published": true,
    "featured": true,
    "created_at": "2024-09-20T10:00:00+00:00"
  },
  {
    "id": "5",
    "title": "Black & White",
    "slug": "black-and-white",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-20.jpg",
    "category": "Black & White",
    "excerpt": "Monochrome studies of form, texture, and mood.",
    "body": "A quieter register that strips colour so expression and geometry lead.",
    "published": true,
    "featured": true,
    "created_at": "2024-09-10T10:00:00+00:00"
  },
  {
    "id": "6",
    "title": "Graduation",
    "slug": "graduation",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A18.jpg",
    "category": "Graduation",
    "excerpt": "Graduation portraits that mark the milestone with pride.",
    "body": "Individual and group frames for the day you cross the stage.",
    "published": true,
    "featured": false,
    "created_at": "2024-08-20T10:00:00+00:00"
  },
  {
    "id": "7",
    "title": "Family",
    "slug": "family",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-1.jpg",
    "category": "Family",
    "excerpt": "Family sessions built around warmth and real interaction.",
    "body": "Natural family photographs that feel lived-in rather than posed.",
    "published": true,
    "featured": false,
    "created_at": "2024-08-10T10:00:00+00:00"
  },
  {
    "id": "8",
    "title": "Art",
    "slug": "art",
    "cover_url": "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-1.jpg",
    "category": "Art",
    "excerpt": "Art-led frames where composition and atmosphere come first.",
    "body": "Creative stills that sit between portraiture and fine-art photography.",
    "published": true,
    "featured": false,
    "created_at": "2024-07-20T10:00:00+00:00"
  }
];

/** Extra gallery frames attached after seed by slug. */
export const portfolioMediaBySlug: Record<string, string[]> = {
  "portrait": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-71.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-80.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-106.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-75.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-11.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-30.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-52.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-33.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-59.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-84.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-32.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-76.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-12.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-25.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-92.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-88.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-82.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-31.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-102.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-62.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-105.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-69.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-41.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-45.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-95.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-22.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-51.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-39.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-9.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-42.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-79.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-109.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-107.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-64.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-16.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-23.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-65.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-57.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-43.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-8.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-54.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-87.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-112.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-46.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-18.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-63.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-60.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-55.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-100.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-13.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-21.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-1.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-111.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-77.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-91.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-97.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-7.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-86.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-14.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/portrait/Portrait-50.jpg"
  ],
  "wedding": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n4.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n1.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/n6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/wedding/Wedding-1.jpg"
  ],
  "pre-wedding": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-18.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-11.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-8.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/pre-wedding/Pre-Wedding-9.jpg"
  ],
  "product": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-1.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-4.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/product/product-2.jpg"
  ],
  "black-and-white": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-16.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-1.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-9.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-18.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white11.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-4.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-12.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-19.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-15.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/Pre-Wedding-14.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/black-and-white/black-and-white-6.jpg"
  ],
  "graduation": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A21.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/MKS4069-scaled.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A7.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-4.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A24.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/MKS4079-scaled.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A19.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/graduation.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/graduation/A8.jpg"
  ],
  "family": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family-3.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/family/family.jpg"
  ],
  "art": [
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-2.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-5.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-4.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-6.jpg",
    "https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/art/Art-3.jpg"
  ]
};

export const servicePackages: ServicePackage[] = [
  {
    id: "pkg-1",
    name: "Compact",
    description: "Per hour portraits and events — a focused session with clear deliverables.",
    price_cents: 25000,
    currency: "gbp",
    stripe_price_id: null,
    features: [
      "1hr (up to 2 outfits)",
      "8 professionally edited images",
      "Proof images within 24hrs",
      "7 working days delivery",
      "Extra images at £20 each",
    ],
    active: true,
    sort_order: 1,
  },
  {
    id: "pkg-2",
    name: "Standard",
    description: "Per 1hr 30mins portraits and events — more outfits and more finished frames.",
    price_cents: 35000,
    currency: "gbp",
    stripe_price_id: null,
    features: [
      "1hr 30mins (up to 3 outfits)",
      "12 professionally edited images",
      "Proof images within 24hrs",
      "9 working days delivery",
      "Extra images at £20 each",
    ],
    active: true,
    sort_order: 2,
  },
  {
    id: "pkg-3",
    name: "Extended",
    description: "Per 2 hours portraits and events — the fullest studio package on the board.",
    price_cents: 45000,
    currency: "gbp",
    stripe_price_id: null,
    features: [
      "2hrs (up to 4 outfits)",
      "16 professionally edited images",
      "Proof images within 24hrs",
      "11 working days delivery",
      "Extra images at £20 each",
    ],
    active: true,
    sort_order: 3,
  },
  {
    id: "pkg-4",
    name: "Event Coverage",
    description: "Per hour event coverage only. Portrait sessions are booked separately.",
    price_cents: 10000,
    currency: "gbp",
    stripe_price_id: null,
    features: [
      "Event coverage only (portrait session not included)",
      "Transport and logistics charged separately",
      "£130/hour after 10pm",
    ],
    active: true,
    sort_order: 4,
  },
];

export const blogPosts: BlogPost[] = [];

export const studioUpdates: StudioUpdate[] = [
  {
    id: "u1",
    title: "Booking note",
    body: "To secure a date, book at least 10 days in advance. Studio shoot deposits are non-refundable.",
    created_at: "2024-11-01T10:00:00Z",
  },
  {
    id: "u2",
    title: "Studio hours",
    body: "Monday to Saturday 9:00–18:00. Sunday sessions are available on request.",
    created_at: "2024-10-15T10:00:00Z",
  },
];

export function formatPrice(cents: number, currency = "gbp") {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
