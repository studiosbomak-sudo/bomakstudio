export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  id: string;
  label: string;
  description: string;
  items: FaqItem[];
};

export const faqHero = {
  eyebrow: "FAQ",
  title: "Questions, answered.",
  subtitle:
    "Everything clients usually ask before booking a portrait, wedding, family, or brand session with Bomak Studios.",
};

export const faqCategories: FaqCategory[] = [
  {
    id: "booking",
    label: "Booking & planning",
    description: "How to reserve a date and prepare for your session.",
    items: [
      {
        id: "how-to-book",
        question: "How do I book a session with Bomak Studios?",
        answer:
          "Choose a package on the Services page or send a short brief through Contact. Once we confirm creative direction and availability, we’ll send a booking link with a deposit to secure your date.",
      },
      {
        id: "how-far-ahead",
        question: "How far in advance should I book?",
        answer:
          "Portraits and brand shoots: 2–6 weeks is ideal. Weddings and large family events: 3–9 months ahead is best, especially for peak seasons (spring, summer, and December).",
      },
      {
        id: "deposit",
        question: "Do you require a deposit?",
        answer:
          "Yes. A non-refundable deposit holds your date and covers pre-production. The remaining balance is due before or on the session day, depending on the package.",
      },
      {
        id: "reschedule",
        question: "Can I reschedule if something comes up?",
        answer:
          "Yes, with notice. We’ll move you to the next available date when possible. Late cancellations may forfeit the deposit—details are always listed in your booking agreement.",
      },
      {
        id: "consultation",
        question: "Do we get a planning call before the shoot?",
        answer:
          "Absolutely. Every booking includes a short consult (call or chat) to align on location, wardrobe, timeline, must-have shots, and the feeling you want the images to carry.",
      },
    ],
  },
  {
    id: "pricing",
    label: "Pricing & packages",
    description: "What’s included, add-ons, and how investment works.",
    items: [
      {
        id: "whats-included",
        question: "What’s included in a typical package?",
        answer:
          "Coverage time, creative direction, professional editing, and a curated online gallery. Higher tiers may include second shooter support, rush delivery, prints, or album design—see Services for current offerings.",
      },
      {
        id: "custom-quote",
        question: "Can you create a custom quote?",
        answer:
          "Yes. Multi-day weddings, campaigns, travel shoots, and studio+location hybrids are quoted to fit the scope. Share your dates, location, and goals and we’ll build a clear proposal.",
      },
      {
        id: "payment-methods",
        question: "What payment methods do you accept?",
        answer:
          "Card payments through our secure checkout, bank transfer, and approved invoicing for commercial clients. Installment options may be available for larger wedding packages.",
      },
      {
        id: "travel-fees",
        question: "Do you charge travel fees?",
        answer:
          "Local Cambridge sessions are usually included. Destinations outside our local radius may include mileage or travel-day fees. We’ll outline any travel costs in writing before you book.",
      },
      {
        id: "discounts",
        question: "Do you offer discounts for returning clients?",
        answer:
          "We love long-term relationships. Returning clients and multi-session retainers often receive priority dates and preferential package pricing—ask when you enquire.",
      },
    ],
  },
  {
    id: "session-day",
    label: "On the day",
    description: "What to expect when the camera comes out.",
    items: [
      {
        id: "how-long",
        question: "How long does a session usually take?",
        answer:
          "Mini / express sessions: about 30–45 minutes. Standard portraits and family: 1–2 hours. Brand and product: half or full day. Weddings: by coverage hours in your package.",
      },
      {
        id: "posing",
        question: "I’m camera-shy—will you guide posing?",
        answer:
          "Yes. We direct with simple prompts and movement so expressions stay natural. You won’t need to “know how to pose”—that’s our job.",
      },
      {
        id: "kids-pets",
        question: "Can we include kids or pets?",
        answer:
          "Please do. We pace the session around their energy, capture candid moments first, then settle into portraits. Bring favorite snacks/toys for little ones and a helper for pets if needed.",
      },
      {
        id: "second-shooter",
        question: "Will there be a second photographer?",
        answer:
          "For many weddings and larger events, yes—so we can cover ceremony, details, and guests at once. Portrait and brand sessions are usually led by one photographer unless scoped otherwise.",
      },
      {
        id: "makeup",
        question: "Should I book hair and makeup?",
        answer:
          "Recommended for formal portraits and weddings. Soft, camera-friendly makeup photographs best. We can suggest trusted stylists if you’d like introductions.",
      },
    ],
  },
  {
    id: "wardrobe",
    label: "Wardrobe & styling",
    description: "What to wear so the frame feels intentional.",
    items: [
      {
        id: "what-to-wear",
        question: "What should we wear?",
        answer:
          "Choose cohesive tones over matching outfits. Soft neutrals, earth tones, and deep blues photograph beautifully. Avoid large logos and neon patterns that pull attention from faces.",
      },
      {
        id: "outfit-changes",
        question: "Can we change outfits mid-session?",
        answer:
          "Yes—build change time into the schedule. One or two looks is ideal for most portrait sessions; weddings naturally include ceremony and reception styling.",
      },
      {
        id: "props",
        question: "Can we bring props or personal items?",
        answer:
          "Meaningful props (rings, instruments, heirlooms, products for brand work) are welcome when they support the story. Keep it simple so the session stays fluid.",
      },
      {
        id: "cultural-attire",
        question: "Do you photograph cultural or traditional attire?",
        answer:
          "With care and respect. Tell us about the garments and moments that matter most so we can plan light, timing, and detail frames properly.",
      },
    ],
  },
  {
    id: "weather",
    label: "Location & weather",
    description: "Studios, outdoors, and backup plans.",
    items: [
      {
        id: "outdoor-rain",
        question: "What if it rains on an outdoor shoot?",
        answer:
          "Light rain can be beautiful; heavy weather gets a reschedule or covered location backup. We’ll monitor the forecast together and decide early so nobody is guessing on the day.",
      },
      {
        id: "golden-hour",
        question: "Do you shoot at golden hour?",
        answer:
          "Often—especially for portraits, couples, and family sessions. We’ll recommend a start time based on season and location so the light works for you.",
      },
      {
        id: "studio-vs-location",
        question: "Studio or on-location—which is better?",
        answer:
          "Studio offers controlled light and privacy. Locations add atmosphere and story. Many clients combine both. We’ll recommend based on your goal and timeline.",
      },
      {
        id: "permits",
        question: "Do we need permits for public locations?",
        answer:
          "Some parks, estates, and venues require permits or fees. If your dream location needs clearance, we’ll flag it during planning so there are no surprises.",
      },
    ],
  },
  {
    id: "deliverables",
    label: "Galleries & delivery",
    description: "Editing style, timelines, and how you receive images.",
    items: [
      {
        id: "turnaround",
        question: "How long until we receive our photos?",
        answer:
          "Most portrait and brand galleries: about 1–3 weeks. Weddings: typically 4–8 weeks depending on season volume. Rush delivery can be added when available.",
      },
      {
        id: "how-many-images",
        question: "How many edited images will we get?",
        answer:
          "It depends on coverage length and package. You’ll receive a curated set—not every frame. Quality over quantity, with enough variety for prints, social, and keepsakes.",
      },
      {
        id: "editing-style",
        question: "What’s your editing style?",
        answer:
          "Clean, cinematic, and true-to-life with intentional color. We enhance light and skin naturally—no heavy filters that date the work. Consistency across your gallery is the priority.",
      },
      {
        id: "raw-files",
        question: "Can we get RAW or unedited files?",
        answer:
          "We deliver fully edited high-resolution JPEGs (and web-ready versions when useful). RAW files are part of our creative process and aren’t included in standard packages.",
      },
      {
        id: "gallery-access",
        question: "How do we view and download the gallery?",
        answer:
          "When your gallery is published, sign in to your client dashboard under Galleries (or open the order). Download individual images and video, or use Download all for a zip. Galleries stay available for 60 days after we publish them, then they’re removed—so save what you need before the window closes.",
      },
      {
        id: "retouching",
        question: "Do you offer extra retouching?",
        answer:
          "Standard editing includes color, exposure, and natural polish. Advanced beauty or product compositing can be added as an à la carte service when needed.",
      },
    ],
  },
  {
    id: "weddings",
    label: "Weddings & events",
    description: "Ceremony coverage, timelines, and guest photos.",
    items: [
      {
        id: "wedding-hours",
        question: "How many hours of wedding coverage do we need?",
        answer:
          "Most couples book 6–10 hours: getting ready through early reception. Full-day coverage captures every chapter without rushing. We’ll help map hours to your timeline.",
      },
      {
        id: "shot-list",
        question: "Can we give you a shot list?",
        answer:
          "Yes—especially for family formals and cultural moments. We keep it focused so the day still flows. Candid storytelling remains central.",
      },
      {
        id: "unplugged",
        question: "Do you recommend an unplugged ceremony?",
        answer:
          "We do. Guests present (phones down) means cleaner aisles, better eye contact, and photos you’ll treasure. A short announcement from your celebrant works wonders.",
      },
      {
        id: "engagement",
        question: "Do packages include an engagement shoot?",
        answer:
          "Many wedding collections do, or it can be added. It’s a relaxed way to get comfortable on camera and create save-the-date images before the big day.",
      },
    ],
  },
  {
    id: "commercial",
    label: "Brand & commercial",
    description: "Usage rights, campaigns, and product work.",
    items: [
      {
        id: "usage-rights",
        question: "Who owns the images and how can we use them?",
        answer:
          "Bomak Studios retains copyright. Clients receive a license to use delivered images as outlined in the agreement—personal use for private clients; defined commercial usage for brands.",
      },
      {
        id: "brand-brief",
        question: "What should a brand brief include?",
        answer:
          "Goals, audience, must-have shots, product list, wardrobe/props, locations, usage channels (web, social, print, OOH), and deadlines. A mood board helps us match your visual language.",
      },
      {
        id: "model-release",
        question: "Do you handle model releases?",
        answer:
          "For commercial work, yes—we coordinate releases for talent when required. Personal family sessions don’t need commercial releases unless you later license images for ads.",
      },
      {
        id: "video",
        question: "Do you offer video as well as photography?",
        answer:
          "Yes—photography and videography can be booked together for weddings, brand films, and event coverage. Ask for a combined proposal if you need both stills and motion.",
      },
    ],
  },
  {
    id: "prints",
    label: "Prints & albums",
    description: "Turning files into something you can hold.",
    items: [
      {
        id: "print-orders",
        question: "Can we order prints through you?",
        answer:
          "Yes. We partner with professional labs for archival prints, canvases, and framed pieces. Your gallery will note available products when print sales are enabled.",
      },
      {
        id: "albums",
        question: "Do you design wedding albums?",
        answer:
          "Album design is available as an add-on or package upgrade. You’ll review a digital proof before printing so every spread feels intentional.",
      },
      {
        id: "print-yourself",
        question: "Can we print the files ourselves?",
        answer:
          "Personal-use licenses usually allow home or retail printing. For best results, use a pro lab and avoid heavy phone filters on already-edited files.",
      },
    ],
  },
  {
    id: "practical",
    label: "Practical details",
    description: "Policies, privacy, and getting in touch.",
    items: [
      {
        id: "guests",
        question: "Can friends come along to the shoot?",
        answer:
          "One quiet helper is fine. Large crowds slow direction and change the energy. For intimate sessions, keep the set small so you stay present.",
      },
      {
        id: "privacy",
        question: "Will you share our photos online?",
        answer:
          "We may feature selected images on our site and socials unless you request privacy. Weddings and family sessions can be marked confidential on request—just tell us when booking.",
      },
      {
        id: "drone",
        question: "Do you use drones?",
        answer:
          "Drone work is available where regulations and venue rules allow, typically as a planned add-on. We’ll confirm legality and weather suitability before flight.",
      },
      {
        id: "still-unsure",
        question: "I still have a question—what next?",
        answer:
          "Send a message through Contact or email us with your date, location, and what you’re hoping to create. We’re happy to advise even if you’re still deciding.",
      },
    ],
  },
];

/** Highlight reel for About and compact embeds */
export const faqFeaturedIds = [
  "how-to-book",
  "how-far-ahead",
  "whats-included",
  "turnaround",
  "what-to-wear",
  "outdoor-rain",
  "usage-rights",
  "still-unsure",
] as const;

export function getFeaturedFaqs(): FaqItem[] {
  const map = new Map(
    faqCategories.flatMap((category) =>
      category.items.map((item) => [item.id, item] as const),
    ),
  );
  return faqFeaturedIds
    .map((id) => map.get(id))
    .filter((item): item is FaqItem => Boolean(item));
}

export function getAllFaqItems(): FaqItem[] {
  return faqCategories.flatMap((category) => category.items);
}
