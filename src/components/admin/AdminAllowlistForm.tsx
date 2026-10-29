"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminAllowlistForm({ emails }: { emails: string[] }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/admin/allowlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage("Email added to admin allowlist.");
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function removeEmail(email: string) {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/allowlist?email=${encodeURIComponent(email)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border text-foreground">
      <CardHeader>
        <CardTitle className="font-display text-xl text-foreground">
          Admin email allowlist
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Only these emails (or users with app_metadata.role=admin) become admins on
          signup. First-signup-wins is disabled.
        </p>
        <div className="space-y-2">
          {emails.map((email) => (
            <div
              key={email}
              className="flex items-center justify-between border border-border px-3 py-2"
            >
              <span className="text-sm">{email}</span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-foreground hover:bg-muted"
                disabled={loading}
                onClick={() => removeEmail(email)}
                aria-label={`Remove ${email}`}
              >
                <TrashIcon />
              </Button>
            </div>
          ))}
          {emails.length === 0 ? (
            <p className="text-sm text-muted-foreground">No allowlisted emails yet.</p>
          ) : null}
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email" className="text-muted-foreground">
              Add email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
          {message ? <p className="text-sm text-primary">{message}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Add to allowlist"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
