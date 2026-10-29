import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center gradient-mesh px-5">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <BrandLogo />
          <h1 className="mt-4 font-display text-3xl">Join the studio</h1>
          <p className="text-sm text-muted-foreground">
            Create a client account to book packages and follow updates.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <AuthForm mode="signup" nextPath="/dashboard" />
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Button
              nativeButton={false}
              render={<Link href="/login" />}
              variant="link"
              className="h-auto px-0"
            >
              Sign in
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
