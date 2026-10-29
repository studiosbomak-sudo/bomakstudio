import { FaqView } from "@/components/faq/FaqView";
import { getFaqContent } from "@/lib/content";

export const metadata = {
  title: "FAQ",
  description:
    "Photography FAQ for Bomak Studios—booking, pricing, wardrobe, weather, weddings, brand usage, galleries, and more.",
};

export default async function FaqPage() {
  const content = await getFaqContent();
  return <FaqView content={content} />;
}
