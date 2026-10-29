import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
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
      <Header content={header} />
      <main className="flex-1 gradient-mesh">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
