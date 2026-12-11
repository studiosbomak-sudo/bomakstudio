"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ActiveAnnouncementPopup } from "@/lib/types";

type AnnouncementScope = "public" | "dashboard";

function dismissKey(scope: AnnouncementScope) {
  return `bomak-announcement-dismissed:${scope}`;
}

export function AnnouncementPopup({
  announcement,
  scope = "public",
}: {
  announcement: ActiveAnnouncementPopup;
  scope?: AnnouncementScope;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!announcement.enabled || !announcement.update) return;

    try {
      if (sessionStorage.getItem(dismissKey(scope)) === "1") return;
    } catch {
      // sessionStorage unavailable — still show once this mount
    }

    // Wait for the site preloader (z-100) so the dialog isn't trapped underneath.
    const timer = window.setTimeout(() => setOpen(true), 1800);
    return () => window.clearTimeout(timer);
  }, [announcement.enabled, announcement.update, scope]);

  function dismiss() {
    try {
      sessionStorage.setItem(dismissKey(scope), "1");
    } catch {
      // ignore
    }
    setOpen(false);
  }

  if (!announcement.enabled || !announcement.update) {
    return null;
  }

  const { title, body } = announcement.update;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) dismiss();
        else setOpen(true);
      }}
    >
      <DialogContent
        className="sm:max-w-md gap-5 p-6 z-[110]"
        overlayClassName="z-[110]"
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-tight">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm/relaxed text-muted-foreground whitespace-pre-wrap">
            {body}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" onClick={dismiss}>
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
