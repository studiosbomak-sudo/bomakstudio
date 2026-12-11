import { AnnouncementPopup } from "@/components/announcements/AnnouncementPopup";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import {
  getActiveAnnouncementPopup,
  getHeaderContent,
  getSiteSettings,
} from "@/lib/content";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, header, announcement] = await Promise.all([
    getSiteSettings(),
    getHeaderContent(),
    getActiveAnnouncementPopup(),
  ]);

  return (
    <>
      <Header content={header} />
      <main className="flex-1 gradient-mesh">{children}</main>
      <Footer settings={settings} />
      <AnnouncementPopup announcement={announcement} scope="public" />
    </>
  );
}
