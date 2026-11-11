"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  FilmStripIcon,
  ImageIcon,
  TrashIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DELIVERY_RETENTION_DAYS } from "@/lib/deliveries";
import { uploadDeliverableFile } from "@/lib/storage";
import type { OrderDeliverableFile, OrderDelivery } from "@/lib/types";
import { formatDateTime } from "@/lib/format-date";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminOrderDeliverablesForm({
  orderId,
  delivery,
}: {
  orderId: string;
  delivery: OrderDelivery | null;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<OrderDeliverableFile[]>(
    delivery?.files ?? [],
  );
  const [status, setStatus] = useState(delivery?.status ?? "draft");
  const [expiresAt, setExpiresAt] = useState(delivery?.expires_at ?? null);

  const filesKey = (delivery?.files ?? [])
    .map((f) => `${f.id}:${f.sort_order}`)
    .join("|");

  useEffect(() => {
    setItems(delivery?.files ?? []);
    setStatus(delivery?.status ?? "draft");
    setExpiresAt(delivery?.expires_at ?? null);
  }, [delivery, filesKey]);

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      setMessage("Choose one or more image/video files.");
      setLoading(false);
      return;
    }

    try {
      for (const file of files) {
        const uploaded = await uploadDeliverableFile(orderId, file);
        const res = await fetch("/api/admin/orders/deliverables", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: orderId,
            storage_path: uploaded.storagePath,
            file_name: uploaded.fileName,
            mime_type: uploaded.mimeType,
            size_bytes: uploaded.sizeBytes,
            type: uploaded.type,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to save file");
      }
      setMessage(`Uploaded ${files.length} file${files.length === 1 ? "" : "s"}.`);
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  async function removeFile(id: string) {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/deliverables?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      setItems((current) => current.filter((item) => item.id !== id));
      setMessage("File removed.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setLoading(false);
    }
  }

  async function move(id: string, direction: -1 | 1) {
    const index = items.findIndex((item) => item.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= items.length) return;

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(next, 0, moved);
    setItems(reordered);

    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders/deliverables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordered_ids: reordered.map((item) => item.id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reorder failed");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Reorder failed");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function publish(action: "publish" | "unpublish") {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders/deliverables/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setStatus(data.delivery.status);
      setExpiresAt(data.delivery.expires_at);
      setMessage(
        action === "publish"
          ? `Gallery published. Client has ${DELIVERY_RETENTION_DAYS} days to download.`
          : "Gallery unpublished (draft).",
      );
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Send to client
          </p>
          <h2 className="mt-1 font-display text-2xl tracking-tight">
            Photos & video delivery
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload the finished shoot here, then publish. The client downloads from
            their dashboard → <span className="text-foreground">Galleries</span>.
            Publishing starts a {DELIVERY_RETENTION_DAYS}-day window (re-publish
            resets it).
          </p>
        </div>
        <Badge variant="outline">{status}</Badge>
      </div>

      {expiresAt ? (
        <p className="text-xs text-muted-foreground">
          Available until {formatDateTime(expiresAt)}
        </p>
      ) : null}

      <form onSubmit={onUpload} className="space-y-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="deliverable-files">Add files</Label>
          <Input
            id="deliverable-files"
            name="files"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime,.mov,.m4v"
            multiple
            disabled={loading}
          />
        </div>
        <Button type="submit" disabled={loading} data-icon="inline-start">
          <UploadSimpleIcon />
          {loading ? "Working…" : "Upload"}
        </Button>
      </form>

      <ul className="space-y-2">
        {items.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              {item.type === "video" ? (
                <FilmStripIcon className="size-4 shrink-0 text-primary" />
              ) : (
                <ImageIcon className="size-4 shrink-0 text-primary" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.file_name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.type} · {formatBytes(item.size_bytes)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={loading || index === 0}
                onClick={() => move(item.id, -1)}
                aria-label="Move up"
              >
                <ArrowUpIcon className="size-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={loading || index === items.length - 1}
                onClick={() => move(item.id, 1)}
                aria-label="Move down"
              >
                <ArrowDownIcon className="size-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={loading}
                onClick={() => removeFile(item.id)}
                aria-label="Delete"
              >
                <TrashIcon className="size-4" />
              </Button>
            </div>
          </li>
        ))}
        {items.length === 0 ? (
          <li className="text-sm text-muted-foreground">No files yet.</li>
        ) : null}
      </ul>

      <div className="flex flex-wrap gap-2">
        {status === "published" ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={loading || items.length === 0}
              onClick={() => publish("publish")}
            >
              Re-publish (reset {DELIVERY_RETENTION_DAYS} days)
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={() => publish("unpublish")}
            >
              Unpublish
            </Button>
          </>
        ) : (
          <Button
            type="button"
            disabled={loading || items.length === 0}
            onClick={() => publish("publish")}
          >
            Publish gallery
          </Button>
        )}
      </div>

      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}
