import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = { title: "Login" };

function safeClientNext(next: string | undefined) {
  if (!next || !next.startsWith("/")) return "/dashboard";
  if (next.startsWith("/admin") || next.startsWith("/studio-control")) {
    return "/dashboard";
  }
  if (next.startsWith("//")) return "/dashboard";
  return next;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <div className="relative flex min-h-screen items-center justify-center gradient-mesh px-5">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <BrandLogo />
          <h1 className="mt-4 font-display text-3xl">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to view studio updates and your orders.
          </p>
          {error ? (
            <p className="mt-3 text-sm text-destructive">{error}</p>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <AuthForm mode="login" nextPath={safeClientNext(next)} />
          <p className="text-sm text-muted-foreground">
            New here?{" "}
            <Button
              nativeButton={false}
              render={<Link href="/signup" />}
              variant="link"
              className="h-auto px-0"
            >
              Create an account
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
