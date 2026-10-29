"use client";

import { useEffect, useState, useTransition } from "react";
import { CopyIcon, GithubLogoIcon, GoogleLogoIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OAuthProviderId } from "@/lib/types";

type ProviderRow = {
  provider: OAuthProviderId;
  enabled: boolean;
  client_id: string;
  client_secret_masked: string;
  has_secret: boolean;
  callback_url: string;
};

const meta: Record<
  OAuthProviderId,
  {
    title: string;
    icon: React.ComponentType<{ className?: string; weight?: "duotone" | "regular" | "bold" }>;
    help: string;
  }
> = {
  google: {
    title: "Google",
    icon: GoogleLogoIcon,
    help: "Create an OAuth client in Google Cloud Console → APIs & Services → Credentials.",
  },
  github: {
    title: "GitHub",
    icon: GithubLogoIcon,
    help: "Create an OAuth App under GitHub → Settings → Developer settings → OAuth Apps.",
  },
};

export function AdminOAuthSettingsForm() {
  const [rows, setRows] = useState<ProviderRow[]>([]);
  const [drafts, setDrafts] = useState<
    Record<OAuthProviderId, { enabled: boolean; client_id: string; client_secret: string }>
  >({
    google: { enabled: false, client_id: "", client_secret: "" },
    github: { enabled: false, client_id: "", client_secret: "" },
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function load() {
    const res = await fetch("/api/admin/oauth");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load");
    const providers = (data.providers ?? []) as ProviderRow[];
    setRows(providers);
    const nextDrafts = { ...drafts };
    for (const row of providers) {
      nextDrafts[row.provider] = {
        enabled: row.enabled,
        client_id: row.client_id,
        client_secret: "",
      };
    }
    setDrafts(nextDrafts);
  }

  useEffect(() => {
    startTransition(() => {
      load().catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(provider: OAuthProviderId) {
    setMessage(null);
    setError(null);
    const draft = drafts[provider];
    const res = await fetch("/api/admin/oauth", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        enabled: draft.enabled,
        client_id: draft.client_id,
        client_secret: draft.client_secret,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to save");
      return;
    }
    setMessage(`${meta[provider].title} settings saved. Sign-in updates immediately.`);
    await load();
  }

  async function copyCallback(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Callback URL copied.");
    } catch {
      setError("Could not copy URL");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Access
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Social sign-in
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Add Google or GitHub OAuth credentials here. You do not need to configure
          providers inside the Supabase dashboard — keys live in Studio Control and
          go live as soon as you save and enable them.
        </p>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-primary">{message}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {(["google", "github"] as OAuthProviderId[]).map((provider) => {
          const Icon = meta[provider].icon;
          const row = rows.find((item) => item.provider === provider);
          const draft = drafts[provider];
          return (
            <Card key={provider} className="border-border/70">
              <CardHeader className="flex-row items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" weight="duotone" />
                </span>
                <div>
                  <CardTitle className="font-display text-xl">
                    {meta[provider].title}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {meta[provider].help}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Label>Authorized redirect URI</Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={row?.callback_url ?? ""}
                      className="h-10 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Copy callback URL"
                      onClick={() => row && copyCallback(row.callback_url)}
                    >
                      <CopyIcon />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${provider}-client-id`}>Client ID</Label>
                  <Input
                    id={`${provider}-client-id`}
                    value={draft.client_id}
                    onChange={(e) =>
                      setDrafts((curr) => ({
                        ...curr,
                        [provider]: { ...curr[provider], client_id: e.target.value },
                      }))
                    }
                    className="h-10"
                    autoComplete="off"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${provider}-client-secret`}>Client secret</Label>
                  <Input
                    id={`${provider}-client-secret`}
                    type="password"
                    placeholder={
                      row?.has_secret
                        ? `Saved (${row.client_secret_masked}) — leave blank to keep`
                        : "Paste client secret"
                    }
                    value={draft.client_secret}
                    onChange={(e) =>
                      setDrafts((curr) => ({
                        ...curr,
                        [provider]: {
                          ...curr[provider],
                          client_secret: e.target.value,
                        },
                      }))
                    }
                    className="h-10"
                    autoComplete="new-password"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={draft.enabled}
                    onChange={(e) =>
                      setDrafts((curr) => ({
                        ...curr,
                        [provider]: {
                          ...curr[provider],
                          enabled: e.target.checked,
                        },
                      }))
                    }
                  />
                  Enable on login / signup
                </label>
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => save(provider)}
                >
                  {pending ? "Saving…" : `Save ${meta[provider].title}`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
