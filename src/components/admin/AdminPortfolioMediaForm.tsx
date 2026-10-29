"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaAsset } from "@/lib/types";
import { uploadStudioImage } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function AdminPortfolioMediaForm({
  projectId,
  media,
}: {
  projectId: string;
  media: MediaAsset[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState(media);

  const mediaKey = media.map((item) => `${item.id}:${item.sort_order}`).join("|");
  useEffect(() => {
    setItems(media);
  }, [media, mediaKey]);

  const duplicateUrls = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.url, (counts.get(item.url) ?? 0) + 1);
    }
    return new Set(
      [...counts.entries()]
        .filter(([, count]) => count > 1)
        .map(([url]) => url),
    );
  }, [items]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    try {
      const file = form.get("media_file");
      let url = String(form.get("media_url") || "").trim();
      if (file instanceof File && file.size > 0) {
        url = await uploadStudioImage("portfolio", file);
      }
      if (!url) throw new Error("Add an image file or URL.");

      const res = await fetch("/api/admin/portfolio/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          url,
          alt: form.get("alt") || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add media");
      setMessage("Image added.");
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to add media");
    } finally {
      setLoading(false);
    }
  }

  async function removeMedia(id: string) {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/portfolio/media?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      setItems((current) => current.filter((item) => item.id !== id));
      setMessage("Image removed.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setLoading(false);
    }
  }

  async function persistOrder(next: MediaAsset[]) {
    setItems(next);
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/portfolio/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          ordered_ids: next.map((item) => item.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reorder");
      setMessage("Gallery order saved.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to reorder");
      setItems(media);
    } finally {
      setLoading(false);
    }
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    void persistOrder(next);
  }

  return (
    <div className="space-y-6 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="font-display text-2xl text-foreground">Gallery images</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Preview each frame, spot duplicates, and reorder with the arrows.
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((asset, index) => {
            const isDuplicate = duplicateUrls.has(asset.url);
            return (
              <div
                key={asset.id}
                className={cn(
                  "group relative overflow-hidden rounded-xl border bg-muted/20",
                  isDuplicate ? "border-destructive/50" : "border-border",
                )}
              >
                <div className="relative aspect-[4/5] bg-muted">
                  <Image
                    src={asset.url}
                    alt={asset.alt || `Gallery image ${index + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 220px"
                  />
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
                    <Badge
                      variant="secondary"
                      className="bg-background/90 text-foreground backdrop-blur"
                    >
                      {index + 1}
                    </Badge>
                    {isDuplicate ? (
                      <Badge variant="destructive">Duplicate</Badge>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-border bg-card/90 p-1.5">
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={loading || index === 0}
                      onClick={() => moveItem(index, -1)}
                      aria-label="Move earlier"
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={loading || index === items.length - 1}
                      onClick={() => moveItem(index, 1)}
                      aria-label="Move later"
                    >
                      <ArrowDownIcon />
                    </Button>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    disabled={loading}
                    onClick={() => removeMedia(asset.id)}
                    aria-label="Remove image"
                  >
                    <TrashIcon />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No gallery images yet.
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-4 border-t border-border pt-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="media_file" className="text-muted-foreground">
            Upload image
          </Label>
          <Input
            id="media_file"
            name="media_file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
            className="border-border bg-muted/40 text-foreground"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="media_url" className="text-muted-foreground">
            Or paste image URL
          </Label>
          <Input
            id="media_url"
            name="media_url"
            type="url"
            className="h-10 border-border bg-muted/40 text-foreground"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="alt" className="text-muted-foreground">
            Alt text
          </Label>
          <Input
            id="alt"
            name="alt"
            className="h-10 border-border bg-muted/40 text-foreground"
          />
        </div>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        <Button type="submit" disabled={loading}>
          {loading ? "Saving…" : "Add image"}
        </Button>
      </form>
    </div>
  );
}
