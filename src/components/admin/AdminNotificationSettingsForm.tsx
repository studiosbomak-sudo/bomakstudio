"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { NotificationSettings } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

export function AdminNotificationSettingsForm({
  settings,
  resendConfigured,
  fromEmail,
}: {
  settings: NotificationSettings;
  resendConfigured: boolean;
  fromEmail: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/notification-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email_order_paid: form.get("email_order_paid") === "on",
          email_delivery_ready: form.get("email_delivery_ready") === "on",
          email_expiry_warning: form.get("email_expiry_warning") === "on",
          email_contact_inquiry: form.get("email_contact_inquiry") === "on",
          reply_to_override: form.get("reply_to_override") || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage("Notification settings saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  const toggles: Array<{
    name: keyof Pick<
      NotificationSettings,
      | "email_order_paid"
      | "email_delivery_ready"
      | "email_expiry_warning"
      | "email_contact_inquiry"
    >;
    label: string;
    hint: string;
  }> = [
    {
      name: "email_order_paid",
      label: "Order paid",
      hint: "Email the client when Stripe marks an order paid.",
    },
    {
      name: "email_delivery_ready",
      label: "Gallery ready",
      hint: "Email when you publish a deliverable gallery.",
    },
    {
      name: "email_expiry_warning",
      label: "Expiry warnings",
      hint: "Remind clients 7 days and 1 day before gallery expiry.",
    },
    {
      name: "email_contact_inquiry",
      label: "Contact inquiries",
      hint: "Notify the studio inbox email on new contact form messages.",
    },
  ];

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-medium">Email & notifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Studio-wide toggles. Client prefs can still opt out per event.
            </p>
          </div>
          <Badge variant={resendConfigured ? "default" : "secondary"}>
            {resendConfigured ? "Resend ready" : "Resend missing"}
          </Badge>
        </div>

        <p className="text-xs text-muted-foreground">
          From: {fromEmail || "not set (RESEND_FROM_EMAIL)"}
        </p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {toggles.map((toggle) => (
            <label
              key={toggle.name}
              className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 px-3 py-3"
            >
              <input
                type="checkbox"
                name={toggle.name}
                defaultChecked={settings[toggle.name]}
                className="mt-1"
              />
              <span>
                <span className="block text-sm font-medium">{toggle.label}</span>
                <span className="block text-xs text-muted-foreground">
                  {toggle.hint}
                </span>
              </span>
            </label>
          ))}

          <div className="flex flex-col gap-2">
            <Label htmlFor="reply_to_override">Reply-to override</Label>
            <Input
              id="reply_to_override"
              name="reply_to_override"
              defaultValue={settings.reply_to_override ?? ""}
              placeholder="Optional — defaults to studio contact email"
            />
          </div>

          {message ? (
            <p className="text-sm text-muted-foreground">{message}</p>
          ) : null}

          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save notification settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
