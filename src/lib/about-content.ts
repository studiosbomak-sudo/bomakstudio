const asset = (name: string, ext = "jpg") =>
  `https://izuuaprcbjvsyjlgesny.supabase.co/storage/v1/object/public/portfolio/about/${name}.${ext}`;

export const aboutHero = {
  eyebrow: "About us",
  title: "Where vision meets creativity.",
  image: asset("studio"),
} as const;

export const aboutWelcome = {
  title: "Welcome to Bomak Studios!",
  body: "At the unbelievable, believe it or not, BOMAK STUDIOS, we truly believe that a picture tells a thousand words. We’re a team of creatives, passionate about specialising in photography and videography to bring those memorable moments into life. From the joy of your wedding day to capturing the soul of your brand to the energy of a live event—we’re here to bring your vision into reality.",
} as const;

export const aboutStory = {
  title: "Our story",
  body: "Founded in 2014, BOMAK STUDIOS started with a straightforward philosophy: to produce striking, timeless imagery that tells a story. Growing from a small photography setup into a full-service studio that now offers photography and videography services, we combine our love for visual arts with the latest technology and a great understanding of our clients’ demands. We pride ourselves on our customised approach by taking the time to get to know each of our clients and their distinctive vision. While behind the scenes, our team puts every effort into assuring that every project, from large to small, is accomplished with excellence. Be it an intimate portrait or a mega event, we take each project with the same level of care and creativity.",
  image: asset("approach"),
} as const;

export const aboutLeads = [
  {
    name: "Doubra Eshofonie",
    role: "Lead Photographer & Founder",
    since: "Since 2010",
    image: asset("doubra"),
    bio: "Doubra brings 15 years of expertise behind the lens at BOMAK STUDIOS, creating creative fuel to document moments of relevance. He strikes a balance between imagery and technical finesse in his shots, making the image or footage relevant to the client and the viewer.",
  },
  {
    name: "Okhai Glory",
    role: "Lead Videographer",
    since: "Since 2020",
    image: asset("glory"),
    bio: "Storyteller at heart, Glory is passionate about creating cinematic experiences that make each moment unforgettable. He brings narrative and emotion into each video with keen attention to detail and a passion for film.",
  },
  {
    name: "Olamide Dada",
    role: "Photo Editor / Retoucher",
    since: "Editing wizard",
    image: null,
    bio: "Our editing wizard! Olamide ensures each photo is polished to perfection. With a keen eye for colour, composition, and mood, he brings out the best in every shot.",
  },
] as const;

export const aboutTeam = [
  {
    name: "Doubra Eshofonie",
    role: "Creative Director / Art Director",
    since: "Since 2010",
    image: asset("doubra"),
  },
  {
    name: "Emmanuel Ayo-Loto",
    role: "Graphics Designer",
    since: "Since 2015",
    image: asset("emmanuel"),
  },
  {
    name: "Evborokhai Glory Okhai",
    role: "Videographer",
    since: "Since 2020",
    image: asset("glory"),
  },
  {
    name: "Folahanmi Agoi",
    role: "Assistant Videographer",
    since: "Since 2022",
    image: asset("folahanmi"),
  },
  {
    name: "Eshofonie Increase",
    role: "General Counsel",
    since: "Since 2022",
    image: asset("increase", "png"),
  },
  {
    name: "David Efosa",
    role: "Studio Manager / Operations Manager",
    since: "Since 2020",
    image: asset("david"),
  },
  {
    name: "Morenike Olajumoke",
    role: "Sales & Client Relations Manager",
    since: "Since 2016",
    image: null,
  },
  {
    name: "Oluyemi Augustine",
    role: "Web Developer / IT Specialist",
    since: "Since 2022",
    image: asset("oluyemi"),
  },
] as const;

export const aboutApproach = [
  {
    step: "01",
    title: "Personalised consultation",
    body: "We begin any work with a consultation wherein we try to understand your needs, style, and preference. This enables us to design an approach that gives us exactly what you are looking for in the work.",
  },
  {
    step: "02",
    title: "Expert execution",
    body: "Our team of specialists wields the latest equipment for every shoot to capture a moment with precision—be it a photograph or a video. Using lighting, angles, and composition, we ensure an extraordinary finished product.",
  },
  {
    step: "03",
    title: "Post-production perfection",
    body: "After the shoot, our editing team diligently perfects your photos and videos, attending to each minute detail in colour grading, sound design, and retouching so the result is exactly what you wanted—and more.",
  },
] as const;

export const aboutApproachIntro =
  "Collaboration and communication are cornerstones of our process at BOMAK STUDIOS. We believe great photography and videography go so much further than simply pointing a camera and pushing a button. It’s about understanding the story, the emotion, and the vision that a client has. Whether on a wedding day with a couple or capturing a corporate video, we take the time to understand the story you want to tell.";

export const aboutValues = [
  {
    title: "Creative excellence",
    body: "More than just taking pictures or making videos, it’s about telling stories—creatively, passionately, and from the heart. Every shot is composed to bring about emotion and capture the essence of your moment with a unique feel.",
  },
  {
    title: "Customised experience",
    body: "No two clients are ever truly the same. Whether it’s a milestone or a business venture, we work hand-in-hand with you to bring your vision to life in a way that feels true to your style, goals, and preferences.",
  },
  {
    title: "Professionalism & reliability",
    body: "From the first consultation through to final delivery, dealings are as smooth and hassle-free as possible. We are committed to superior service and meeting deadlines without compromising quality.",
  },
  {
    title: "Versatility",
    body: "Weddings and events, corporate videos, brand photography—we offer a full-service studio for whatever you may need. From a single portrait to full-scale production, we’ve got you covered.",
  },
] as const;

export const aboutClosing = {
  title: "Let’s create something beautiful",
  body: "We will feel lucky to be a part of your next endeavour. May it be a wedding, product launch, or any special event, let BOMAK STUDIOS help you catch these life-lasting moments.",
} as const;
