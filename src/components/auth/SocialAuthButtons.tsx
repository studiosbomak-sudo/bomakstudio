"use client";

import { useEffect, useState } from "react";
import { GithubLogoIcon, GoogleLogoIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { OAuthProviderId, PublicOAuthProvider } from "@/lib/types";

const icons: Record<
  OAuthProviderId,
  React.ComponentType<{ className?: string; weight?: "duotone" | "regular" | "bold" }>
> = {
  google: GoogleLogoIcon,
  github: GithubLogoIcon,
};

const labels: Record<OAuthProviderId, string> = {
  google: "Continue with Google",
  github: "Continue with GitHub",
};

export function SocialAuthButtons({
  nextPath = "/dashboard",
  className,
}: {
  nextPath?: string;
  className?: string;
}) {
  const [providers, setProviders] = useState<PublicOAuthProvider[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/providers")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.providers)) {
          setProviders(data.providers);
        }
      })
      .catch(() => {
        if (!cancelled) setProviders([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (providers.length === 0) return null;

  return (
    <div className={className}>
      <div className="relative my-2">
        <Separator />
        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Or
        </p>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {providers.map((provider) => {
          const Icon = icons[provider.id];
          const href = `/api/auth/oauth/${provider.id}?next=${encodeURIComponent(nextPath)}`;
          return (
            <Button
              key={provider.id}
              nativeButton={false}
              render={<a href={href} />}
              variant="outline"
              className="w-full"
            >
              <Icon data-icon="inline-start" weight="bold" />
              {labels[provider.id]}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
