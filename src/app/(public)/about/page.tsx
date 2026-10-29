import { AboutView } from "@/components/about/AboutView";
import { getAboutContent } from "@/lib/content";

export const metadata = {
  title: "About",
  description:
    "Welcome to Bomak Studios, where vision meets creativity. A Cambridge-based photography and videography studio founded in 2014.",
};

export default async function AboutPage() {
  const content = await getAboutContent();
  return <AboutView content={content} />;
}
