"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function AdminAnnouncementPopupToggle({
  enabled: initialEnabled,
}: {
  enabled: boolean;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onCheckedChange(next: boolean) {
    setPending(true);
    setMessage(null);
    const previous = enabled;
    setEnabled(next);
    try {
      const res = await fetch("/api/admin/announcement-popup", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      setMessage(next ? "Popup is on for visitors & clients." : "Popup is off.");
      router.refresh();
    } catch (err) {
      setEnabled(previous);
      setMessage(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-2xl">Announcement popup</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Label htmlFor="announcement-popup-enabled" className="text-base">
              Show popup to visitors &amp; clients
            </Label>
            <p className="text-sm text-muted-foreground">
              When on, the latest studio update appears once per browser visit on
              the public site and again when clients open the dashboard.
            </p>
          </div>
          <Switch
            id="announcement-popup-enabled"
            checked={enabled}
            disabled={pending}
            onCheckedChange={onCheckedChange}
          />
        </div>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </CardContent>
    </Card>
  );
}
