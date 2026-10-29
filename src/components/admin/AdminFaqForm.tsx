"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FaqContent } from "@/lib/cms/types";

export function AdminFaqForm({ content }: { content: FaqContent }) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [categoriesJson, setCategoriesJson] = useState(
    JSON.stringify(content.categories, null, 2),
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);

    try {
      const categories = JSON.parse(categoriesJson) as FaqContent["categories"];
      if (!Array.isArray(categories)) {
        throw new Error("Categories must be a JSON array");
      }

      const payload: FaqContent = {
        hero: {
          eyebrow: String(form.get("eyebrow") || ""),
          title: String(form.get("title") || ""),
          subtitle: String(form.get("subtitle") || ""),
        },
        categories,
      };

      const res = await fetch("/api/admin/page-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "faq", content: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage("FAQ saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Hero</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="eyebrow" className="text-muted-foreground">
              Eyebrow
            </Label>
            <Input
              id="eyebrow"
              name="eyebrow"
              defaultValue={content.hero.eyebrow}
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className="text-muted-foreground">
              Title
            </Label>
            <Input
              id="title"
              name="title"
              defaultValue={content.hero.title}
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="subtitle" className="text-muted-foreground">
              Subtitle
            </Label>
            <Textarea
              id="subtitle"
              name="subtitle"
              rows={3}
              defaultValue={content.hero.subtitle}
              className="border-border bg-muted/40 text-foreground"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Categories & questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={categoriesJson}
            onChange={(e) => setCategoriesJson(e.target.value)}
            rows={24}
            className="font-mono text-xs border-border bg-muted/40 text-foreground"
          />
        </CardContent>
      </Card>

      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Saving…" : "Save FAQ"}
      </Button>
    </form>
  );
}
