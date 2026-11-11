"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NotificationPreferences } from "@/lib/types";

export function NotificationPreferencesForm({
  preferences,
}: {
  preferences: NotificationPreferences;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/dashboard/notification-preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email_order_paid: form.get("email_order_paid") === "on",
          email_delivery_ready: form.get("email_delivery_ready") === "on",
          email_expiry_warning: form.get("email_expiry_warning") === "on",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage("Preferences saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  const toggles: Array<{
    name: keyof Pick<
      NotificationPreferences,
      "email_order_paid" | "email_delivery_ready" | "email_expiry_warning"
    >;
    label: string;
    hint: string;
  }> = [
    {
      name: "email_order_paid",
      label: "Payment confirmations",
      hint: "When your booking payment succeeds.",
    },
    {
      name: "email_delivery_ready",
      label: "Gallery ready",
      hint: "When your private download gallery is published.",
    },
    {
      name: "email_expiry_warning",
      label: "Expiry reminders",
      hint: "Warnings before your gallery expires (60-day window).",
    },
  ];

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <h2 className="font-medium">Email notifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose which studio emails you want to receive.
            </p>
          </div>

          {toggles.map((toggle) => (
            <label
              key={toggle.name}
              className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 px-3 py-3"
            >
              <input
                type="checkbox"
                name={toggle.name}
                defaultChecked={preferences[toggle.name]}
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

          {message ? (
            <p className="text-sm text-muted-foreground">{message}</p>
          ) : null}

          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save preferences"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
