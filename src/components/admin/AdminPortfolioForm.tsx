"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PortfolioProject } from "@/lib/types";
import { uploadStudioImage } from "@/lib/storage";

export function AdminPortfolioForm({
  project,
}: {
  project?: PortfolioProject;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const editing = Boolean(project);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    try {
      const file = form.get("cover_file");
      let coverUrl = String(form.get("cover_url") || "").trim();
      if (file instanceof File && file.size > 0) {
        coverUrl = await uploadStudioImage("portfolio", file);
      }
      if (!coverUrl) {
        throw new Error("Add a cover image or paste an image URL.");
      }

      const payload = {
        id: project?.id,
        title: form.get("title"),
        slug: form.get("slug"),
        cover_url: coverUrl,
        category: form.get("category"),
        excerpt: form.get("excerpt"),
        body: form.get("body"),
        published: form.get("published") === "on",
        featured: form.get("featured") === "on",
      };

      const res = await fetch("/api/admin/portfolio", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage(editing ? "Project updated." : "Project saved.");
      if (!editing) {
        formEl.reset();
        if (data.id) router.push(`/admin/portfolio/${data.id}`);
      }
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border text-foreground">
      <CardHeader>
        <CardTitle className="font-display text-2xl text-foreground">
          {editing ? "Edit project" : "New project"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {(
            [
              ["title", "Title", project?.title ?? ""],
              ["slug", "Slug", project?.slug ?? ""],
              ["category", "Category", project?.category ?? ""],
            ] as const
          ).map(([name, label, value]) => (
            <div key={name} className="flex flex-col gap-2">
              <Label htmlFor={name} className="text-muted-foreground">
                {label}
              </Label>
              <Input
                id={name}
                name={name}
                required
                defaultValue={value}
                className="h-10 border-border bg-muted/40 text-foreground"
              />
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <Label htmlFor="cover_file" className="text-muted-foreground">
              Cover image
            </Label>
            <Input
              id="cover_file"
              name="cover_file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
              className="border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cover_url" className="text-muted-foreground">
              Or paste a cover URL
            </Label>
            <Input
              id="cover_url"
              name="cover_url"
              type="url"
              defaultValue={project?.cover_url ?? ""}
              className="h-10 border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="excerpt" className="text-muted-foreground">
              Excerpt
            </Label>
            <Textarea
              id="excerpt"
              name="excerpt"
              rows={2}
              defaultValue={project?.excerpt ?? ""}
              className="border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="body" className="text-muted-foreground">
              Body
            </Label>
            <Textarea
              id="body"
              name="body"
              rows={4}
              defaultValue={project?.body ?? ""}
              className="border-border bg-muted/40 text-foreground"
            />
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Label className="gap-2">
              <input
                type="checkbox"
                name="published"
                defaultChecked={project?.published ?? true}
              />{" "}
              Published
            </Label>
            <Label className="gap-2">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={project?.featured ?? false}
              />{" "}
              Featured
            </Label>
          </div>
          {message && <p className="text-sm text-primary">{message}</p>}
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Saving…" : editing ? "Save changes" : "Publish project"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
