"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AdminAuthFormProps = {
  nextPath?: string;
};

export function AdminAuthForm({ nextPath = "/admin" }: AdminAuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");

    try {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        setError(
          "Supabase is not configured yet. Add env vars from .env.example to enable auth.",
        );
        return;
      }

      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        await supabase.auth.signOut();
        setError("Access denied");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        setError("Access denied");
        return;
      }

      const destination =
        nextPath.startsWith("/admin") ? nextPath : "/admin";

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="text-white/70">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-10 border-white/15 bg-white/5 text-hero-ink"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="text-white/70">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="current-password"
          className="h-10 border-white/15 bg-white/5 text-hero-ink"
        />
      </div>
      {error ? <p className="text-sm text-primary">{error}</p> : null}
      <Button type="submit" size="lg" disabled={loading} className="w-full">
        {loading ? "Please wait…" : "Sign in to Studio Control"}
      </Button>
      <SocialAuthButtons nextPath={nextPath} />
      <p className="text-center text-[11px] text-white/55">
        Social sign-in still requires an admin role after Google/GitHub.
      </p>
    </form>
  );
}
