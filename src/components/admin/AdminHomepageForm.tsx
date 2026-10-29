"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { HomepageContent } from "@/lib/cms/types";

export function AdminHomepageForm({ content }: { content: HomepageContent }) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [servicesJson, setServicesJson] = useState(
    JSON.stringify(content.services, null, 2),
  );
  const [testimonialsJson, setTestimonialsJson] = useState(
    JSON.stringify(content.testimonials.items, null, 2),
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const form = new FormData(e.currentTarget);

    try {
      const services = JSON.parse(servicesJson) as HomepageContent["services"];
      const items = JSON.parse(
        testimonialsJson,
      ) as HomepageContent["testimonials"]["items"];

      if (!Array.isArray(services) || !Array.isArray(items)) {
        throw new Error("Services and testimonials items must be JSON arrays");
      }

      const paragraphs = String(form.get("memories_paragraphs") || "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const payload: HomepageContent = {
        servicesIntro: {
          eyebrow: String(form.get("services_eyebrow") || ""),
          title: String(form.get("services_title") || ""),
          body: String(form.get("services_body") || ""),
        },
        services,
        memories: {
          eyebrow: String(form.get("memories_eyebrow") || ""),
          title: String(form.get("memories_title") || ""),
          paragraphs,
          ctaLabel: String(form.get("memories_cta_label") || ""),
          ctaHref: String(form.get("memories_cta_href") || ""),
        },
        aboutPulse: {
          eyebrow: String(form.get("about_eyebrow") || ""),
          greeting: String(form.get("about_greeting") || ""),
          body: String(form.get("about_body") || ""),
          ctaLabel: String(form.get("about_cta_label") || ""),
          ctaHref: String(form.get("about_cta_href") || ""),
        },
        testimonials: {
          rating: String(form.get("testimonials_rating") || ""),
          basedOn: String(form.get("testimonials_based_on") || ""),
          items,
        },
        cta: {
          title: String(form.get("cta_title") || ""),
          body: String(form.get("cta_body") || ""),
          primaryLabel: String(form.get("cta_primary_label") || ""),
          primaryHref: String(form.get("cta_primary_href") || ""),
          secondaryLabel: String(form.get("cta_secondary_label") || ""),
          secondaryHref: String(form.get("cta_secondary_href") || ""),
        },
      };

      const res = await fetch("/api/admin/page-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "homepage", content: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage("Homepage content saved.");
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
          <CardTitle className="text-foreground">Services intro & pillars</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="services_eyebrow"
            label="Eyebrow"
            defaultValue={content.servicesIntro.eyebrow}
          />
          <Field
            id="services_title"
            label="Title"
            defaultValue={content.servicesIntro.title}
          />
          <Area
            id="services_body"
            label="Intro body"
            defaultValue={content.servicesIntro.body}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="services_json" className="text-muted-foreground">
              Services JSON (title, body, href)
            </Label>
            <Textarea
              id="services_json"
              value={servicesJson}
              onChange={(e) => setServicesJson(e.target.value)}
              rows={12}
              className="font-mono text-xs border-border bg-muted/40 text-foreground"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Memories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="memories_eyebrow"
            label="Eyebrow"
            defaultValue={content.memories.eyebrow}
          />
          <Field
            id="memories_title"
            label="Title"
            defaultValue={content.memories.title}
          />
          <Area
            id="memories_paragraphs"
            label="Paragraphs (blank line between)"
            defaultValue={content.memories.paragraphs.join("\n\n")}
            rows={8}
          />
          <Field
            id="memories_cta_label"
            label="CTA label"
            defaultValue={content.memories.ctaLabel}
          />
          <Field
            id="memories_cta_href"
            label="CTA href"
            defaultValue={content.memories.ctaHref}
          />
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">About pulse</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="about_eyebrow"
            label="Eyebrow"
            defaultValue={content.aboutPulse.eyebrow}
          />
          <Field
            id="about_greeting"
            label="Greeting"
            defaultValue={content.aboutPulse.greeting}
          />
          <Area
            id="about_body"
            label="Body"
            defaultValue={content.aboutPulse.body}
            rows={5}
          />
          <Field
            id="about_cta_label"
            label="CTA label"
            defaultValue={content.aboutPulse.ctaLabel}
          />
          <Field
            id="about_cta_href"
            label="CTA href"
            defaultValue={content.aboutPulse.ctaHref}
          />
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Testimonials</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="testimonials_rating"
            label="Rating"
            defaultValue={content.testimonials.rating}
          />
          <Field
            id="testimonials_based_on"
            label="Based on"
            defaultValue={content.testimonials.basedOn}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="testimonials_json" className="text-muted-foreground">
              Reviews JSON (name, quote)
            </Label>
            <Textarea
              id="testimonials_json"
              value={testimonialsJson}
              onChange={(e) => setTestimonialsJson(e.target.value)}
              rows={14}
              className="font-mono text-xs border-border bg-muted/40 text-foreground"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Bottom CTA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field id="cta_title" label="Title" defaultValue={content.cta.title} />
          <Area id="cta_body" label="Body" defaultValue={content.cta.body} />
          <Field
            id="cta_primary_label"
            label="Primary CTA label"
            defaultValue={content.cta.primaryLabel}
          />
          <Field
            id="cta_primary_href"
            label="Primary CTA href"
            defaultValue={content.cta.primaryHref}
          />
          <Field
            id="cta_secondary_label"
            label="Secondary CTA label"
            defaultValue={content.cta.secondaryLabel}
          />
          <Field
            id="cta_secondary_href"
            label="Secondary CTA href"
            defaultValue={content.cta.secondaryHref}
          />
        </CardContent>
      </Card>

      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Saving…" : "Save homepage"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  defaultValue,
}: {
  id: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-muted-foreground">
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        defaultValue={defaultValue}
        className="h-10 border-border bg-muted/40 text-foreground"
      />
    </div>
  );
}

function Area({
  id,
  label,
  defaultValue,
  rows = 3,
}: {
  id: string;
  label: string;
  defaultValue: string;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-muted-foreground">
        {label}
      </Label>
      <Textarea
        id={id}
        name={id}
        defaultValue={defaultValue}
        rows={rows}
        className="border-border bg-muted/40 text-foreground"
      />
    </div>
  );
}
