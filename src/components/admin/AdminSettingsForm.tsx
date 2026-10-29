"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings } from "@/lib/types";

export function AdminSettingsForm({ settings }: { settings: SiteSettings }) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage("Settings saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  const fields: Array<keyof SiteSettings> = [
    "studio_name",
    "tagline",
    "about_blurb",
    "email",
    "phone",
    "address",
    "instagram",
    "twitter",
  ];

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {fields.map((field) => (
            <div key={field} className="flex flex-col gap-2">
              <Label htmlFor={field} className="capitalize">
                {field.replaceAll("_", " ")}
              </Label>
              {field === "about_blurb" ? (
                <Textarea
                  id={field}
                  name={field}
                  defaultValue={String(settings[field] ?? "")}
                  rows={4}
                />
              ) : (
                <Input
                  id={field}
                  name={field}
                  defaultValue={String(settings[field] ?? "")}
                  className="h-10"
                />
              )}
            </div>
          ))}
          {message && <p className="text-sm text-primary">{message}</p>}
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Saving…" : "Save settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
