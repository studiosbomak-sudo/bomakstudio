"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AboutContent } from "@/lib/cms/types";

export function AdminAboutForm({ content }: { content: AboutContent }) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [leadsJson, setLeadsJson] = useState(JSON.stringify(content.leads, null, 2));
  const [teamJson, setTeamJson] = useState(JSON.stringify(content.team, null, 2));
  const [approachJson, setApproachJson] = useState(
    JSON.stringify(content.approach, null, 2),
  );
  const [valuesJson, setValuesJson] = useState(
    JSON.stringify(content.values, null, 2),
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);

    try {
      const leads = JSON.parse(leadsJson) as AboutContent["leads"];
      const team = JSON.parse(teamJson) as AboutContent["team"];
      const approach = JSON.parse(approachJson) as AboutContent["approach"];
      const values = JSON.parse(valuesJson) as AboutContent["values"];

      if (
        !Array.isArray(leads) ||
        !Array.isArray(team) ||
        !Array.isArray(approach) ||
        !Array.isArray(values)
      ) {
        throw new Error("Leads, team, approach, and values must be JSON arrays");
      }

      const payload: AboutContent = {
        hero: {
          eyebrow: String(form.get("hero_eyebrow") || ""),
          title: String(form.get("hero_title") || ""),
          image: String(form.get("hero_image") || ""),
        },
        welcome: {
          title: String(form.get("welcome_title") || ""),
          body: String(form.get("welcome_body") || ""),
        },
        story: {
          title: String(form.get("story_title") || ""),
          body: String(form.get("story_body") || ""),
          image: String(form.get("story_image") || ""),
        },
        leads,
        team,
        approachIntro: String(form.get("approach_intro") || ""),
        approach,
        values,
        closing: {
          title: String(form.get("closing_title") || ""),
          body: String(form.get("closing_body") || ""),
        },
      };

      const res = await fetch("/api/admin/page-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "about", content: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage("About page saved.");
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
          <Field id="hero_eyebrow" label="Eyebrow" defaultValue={content.hero.eyebrow} />
          <Field id="hero_title" label="Title" defaultValue={content.hero.title} />
          <Field id="hero_image" label="Image URL" defaultValue={content.hero.image} />
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Welcome</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="welcome_title"
            label="Title"
            defaultValue={content.welcome.title}
          />
          <Area
            id="welcome_body"
            label="Body"
            defaultValue={content.welcome.body}
            rows={5}
          />
        </CardContent>
      </Card>

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Our story</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field id="story_title" label="Title" defaultValue={content.story.title} />
          <Area id="story_body" label="Body" defaultValue={content.story.body} rows={6} />
          <Field id="story_image" label="Image URL" defaultValue={content.story.image} />
        </CardContent>
      </Card>

      <JsonBlock
        id="leads_json"
        label="Leads JSON (name, role, since, image, bio)"
        value={leadsJson}
        onChange={setLeadsJson}
        rows={16}
      />
      <JsonBlock
        id="team_json"
        label="Team JSON (name, role, since, image)"
        value={teamJson}
        onChange={setTeamJson}
        rows={18}
      />

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Approach</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Area
            id="approach_intro"
            label="Intro"
            defaultValue={content.approachIntro}
            rows={4}
          />
          <JsonBlock
            id="approach_json"
            label="Steps JSON (step, title, body)"
            value={approachJson}
            onChange={setApproachJson}
            rows={10}
            bare
          />
        </CardContent>
      </Card>

      <JsonBlock
        id="values_json"
        label="Values JSON (title, body)"
        value={valuesJson}
        onChange={setValuesJson}
        rows={12}
      />

      <Card className="border-border bg-card text-foreground">
        <CardHeader>
          <CardTitle className="text-foreground">Closing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            id="closing_title"
            label="Title"
            defaultValue={content.closing.title}
          />
          <Area
            id="closing_body"
            label="Body"
            defaultValue={content.closing.body}
            rows={3}
          />
        </CardContent>
      </Card>

      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Saving…" : "Save about page"}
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

function JsonBlock({
  id,
  label,
  value,
  onChange,
  rows,
  bare = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
  bare?: boolean;
}) {
  const fields = (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-muted-foreground">
        {label}
      </Label>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="font-mono text-xs border-border bg-muted/40 text-foreground"
      />
    </div>
  );

  if (bare) return fields;

  return (
    <Card className="border-border bg-card text-foreground">
      <CardContent className="pt-6">{fields}</CardContent>
    </Card>
  );
}
