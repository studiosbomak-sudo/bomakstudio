import { AdminAuthForm } from "@/components/auth/AdminAuthForm";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata = { title: "Studio Control" };

function safeAdminNext(next: string | undefined) {
  if (next && next.startsWith("/admin")) return next;
  return "/admin";
}

export default async function StudioControlLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <div className="admin-chrome relative flex min-h-screen items-center justify-center bg-[#111] px-5 text-hero-ink">
      <div className="absolute right-5 top-5">
        <ThemeToggle className="text-hero-ink hover:bg-white/10 hover:text-hero-ink" />
      </div>
      <div className="w-full max-w-md border border-white/10 bg-black/40 p-8 backdrop-blur-xl">
        <BrandLogo onDark markOnly />
        <h1 className="mt-4 font-display text-3xl text-hero-ink">
          Studio Control
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Sign in with an admin account to manage the site.
        </p>
        {error ? (
          <p className="mt-3 text-sm text-primary">{error}</p>
        ) : null}
        <div className="mt-8">
          <AdminAuthForm nextPath={safeAdminNext(next)} />
        </div>
      </div>
    </div>
  );
}
