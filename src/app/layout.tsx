import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { CameraBackgroundMount } from "@/components/motion/CameraBackgroundMount";
import { NavigationPreloader } from "@/components/motion/NavigationPreloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ThemeProvider } from "@/components/theme/theme-provider";
import {
  THEME_COOKIE_KEY,
  THEME_RESOLVED_COOKIE_KEY,
  type ThemePreference,
} from "@/components/theme/theme-script";
import { Toaster } from "@/components/ui/sonner";
import { getSiteSettings } from "@/lib/content";
import "./globals.css";
import { cn } from "@/lib/utils";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Bomak Studios — Photography",
    template: "%s · Bomak Studios",
  },
  description:
    "Cinematic photography studio for portraits, weddings, and brand campaigns.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/bomak-mark.png", type: "image/png", sizes: "180x180" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStorePromise = cookies();
  const settingsPromise = getSiteSettings();
  const [cookieStore, settings] = await Promise.all([
    cookieStorePromise,
    settingsPromise,
  ]);
  const preferenceRaw = cookieStore.get(THEME_COOKIE_KEY)?.value;
  const resolvedRaw = cookieStore.get(THEME_RESOLVED_COOKIE_KEY)?.value;
  const preference: ThemePreference =
    preferenceRaw === "light" ||
    preferenceRaw === "dark" ||
    preferenceRaw === "system"
      ? preferenceRaw
      : "system";
  const resolved =
    resolvedRaw === "light" || resolvedRaw === "dark"
      ? resolvedRaw
      : preference === "dark"
        ? "dark"
        : "light";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(display.variable, body.variable, resolved)}
      style={{ colorScheme: resolved }}
      data-theme={preference}
    >
      <body className="relative min-h-dvh bg-transparent antialiased">
        <ThemeProvider initialTheme={preference} initialResolved={resolved}>
          <div
            className="pointer-events-none fixed inset-0 -z-10 bg-background/55 dark:bg-background/45"
            aria-hidden
          />
          <CameraBackgroundMount />
          <div className="noise-overlay" aria-hidden />
          <NavigationPreloader studioName={settings.studio_name} />
          <div className="relative z-10">
            <SmoothScroll>{children}</SmoothScroll>
          </div>
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
