import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Preloader } from "@/components/motion/Preloader";
import { getHeaderContent, getSiteSettings } from "@/lib/content";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, header] = await Promise.all([
    getSiteSettings(),
    getHeaderContent(),
  ]);

  return (
    <>
      <Preloader studioName={settings.studio_name} />
      <Header content={header} />
      <main className="flex-1 gradient-mesh">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
