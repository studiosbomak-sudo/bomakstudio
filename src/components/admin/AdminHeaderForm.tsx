"use client";

import { useState } from "react";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { HeaderContent, NavLink } from "@/lib/cms/types";

export function AdminHeaderForm({ content }: { content: HeaderContent }) {
  const [links, setLinks] = useState<NavLink[]>(content.links);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);

    const cleaned = links
      .map((link) => ({
        href: link.href.trim(),
        label: link.label.trim(),
      }))
      .filter((link) => link.href && link.label);

    if (cleaned.length === 0) {
      setMessage("Add at least one navigation link.");
      setLoading(false);
      return;
    }

    const payload: HeaderContent = {
      links: cleaned,
      clientCta: {
        label: String(form.get("client_label") || "Client"),
        href: String(form.get("client_href") || "/login"),
      },
    };

    try {
      const res = await fetch("/api/admin/page-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "header", content: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setLinks(cleaned);
      setMessage("Header & nav saved.");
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
          <CardTitle className="text-foreground">Navigation links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {links.map((link, index) => (
            <div
              key={`${index}-${link.href}`}
              className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"
            >
              <div className="flex flex-col gap-2">
                <Label className="text-muted-foreground">Label</Label>
                <Input
                  value={link.label}
                  onChange={(e) =>
                    setLinks((prev) =>
                      prev.map((item, i) =>
                        i === index ? { ...item, label: e.target.value } : item,
                      ),
                    )
                  }
                  className="h-10 border-border bg-muted/40 text-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-muted-foreground">Href</Label>
                <Input
                  value={link.href}
                  onChange={(e) =>
                    setLinks((prev) =>
                      prev.map((item, i) =>
                        i === index ? { ...item, href: e.target.value } : item,
                      ),
                    )
                  }
                  className="h-10 border-border bg-muted/40 text-foreground"
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-foreground hover:bg-muted"
                  aria-label="Remove link"
                  onClick={() =>
                    setLinks((prev) => prev.filter((_, i) => i !== index))
                  }
                >
                  <TrashIcon />
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            className="border-border text-foreground hover:bg-muted"
            onClick={() =>
              setLinks((prev) => [...prev, { label: "New link", href: "/" }])
            }
          >
            <PlusIcon data-icon="inline-start" />
            Add link
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Client button</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="client_label" className="text-muted-foreground">
              Label
            </Label>
            <Input
              id="client_label"
              name="client_label"
              defaultValue={content.clientCta.label}
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="client_href" className="text-muted-foreground">
              Href
            </Label>
            <Input
              id="client_href"
              name="client_href"
              defaultValue={content.clientCta.href}
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
        </CardContent>
      </Card>

      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Saving…" : "Save header"}
      </Button>
    </form>
  );
}
