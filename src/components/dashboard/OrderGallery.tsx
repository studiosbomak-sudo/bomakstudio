"use client";

import Image from "next/image";
import { useState } from "react";
import {
  DownloadSimpleIcon,
  FilmStripIcon,
  PackageIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { daysUntilExpiry } from "@/lib/deliveries";
import { formatDateTime } from "@/lib/format-date";
import type { OrderDeliverableFile } from "@/lib/types";
import { cn } from "@/lib/utils";

type GalleryFile = OrderDeliverableFile & { url: string };

export function OrderGallery({
  orderId,
  files,
  expiresAt,
  packageName,
}: {
  orderId: string;
  files: GalleryFile[];
  expiresAt: string | null;
  packageName: string;
}) {
  const [zipping, setZipping] = useState(false);
  const daysLeft = daysUntilExpiry(expiresAt);

  async function downloadAll() {
    if (files.length === 0) return;
    setZipping(true);
    try {
      const res = await fetch(`/api/dashboard/orders/${orderId}/download-zip`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Download failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${packageName.replace(/[^\w.-]+/g, "-").toLowerCase()}-gallery.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Download failed");
    } finally {
      setZipping(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {expiresAt ? (
            <Badge variant="outline">
              Until {formatDateTime(expiresAt)}
              {daysLeft !== null ? ` · ${daysLeft}d left` : ""}
            </Badge>
          ) : null}
          <Badge variant="secondary">{files.length} files</Badge>
        </div>
        <Button
          type="button"
          onClick={downloadAll}
          disabled={zipping || files.length === 0}
          data-icon="inline-start"
        >
          <PackageIcon />
          {zipping ? "Preparing zip…" : "Download all"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((file) => (
          <article
            key={file.id}
            className="group overflow-hidden rounded-xl border border-border/70 bg-card"
          >
            <div className="relative aspect-[4/3] bg-muted">
              {file.type === "video" ? (
                <video
                  src={file.url}
                  className="size-full object-cover"
                  controls
                  preload="metadata"
                />
              ) : (
                <Image
                  src={file.url}
                  alt={file.alt || file.file_name}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
              {file.type === "video" ? (
                <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-xs text-white">
                  <FilmStripIcon className="size-3.5" />
                  Video
                </span>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <p className="truncate text-sm font-medium">{file.file_name}</p>
              <Button
                nativeButton={false}
                render={
                  <a
                    href={`/api/dashboard/orders/${orderId}/download?file=${file.id}`}
                  />
                }
                size="sm"
                variant="outline"
                data-icon="inline-start"
                className={cn("shrink-0")}
              >
                <DownloadSimpleIcon />
                Download
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
