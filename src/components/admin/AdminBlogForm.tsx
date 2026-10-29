"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadStudioImage } from "@/lib/storage";

export function AdminBlogForm() {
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
      const file = form.get("cover_file");
      let coverUrl = String(form.get("cover_url") || "").trim();
      if (file instanceof File && file.size > 0) {
        coverUrl = await uploadStudioImage("blog", file);
      }

      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          slug: form.get("slug"),
          cover_url: coverUrl || null,
          excerpt: form.get("excerpt"),
          content: form.get("content"),
          published: form.get("published") === "on",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage("Post saved.");
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-2xl">New post</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required className="h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" required className="h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cover_file">Cover image</Label>
            <Input
              id="cover_file"
              name="cover_file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cover_url">Or paste a cover URL</Label>
            <Input id="cover_url" name="cover_url" type="url" className="h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea id="excerpt" name="excerpt" rows={2} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="content">Markdown content</Label>
            <Textarea id="content" name="content" required rows={8} />
          </div>
          <Label className="gap-2">
            <input type="checkbox" name="published" defaultChecked /> Published
          </Label>
          {message && <p className="text-sm text-primary">{message}</p>}
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Saving…" : "Publish post"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
