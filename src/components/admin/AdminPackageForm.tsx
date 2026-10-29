"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AdminPackageForm({ demo = false }: { demo?: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    const features = String(form.get("features") || "")
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          description: form.get("description"),
          price_cents: Math.round(Number(form.get("price")) * 100),
          currency: "gbp",
          features,
          sync_stripe: form.get("sync_stripe") === "on",
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage(
        data.demo
          ? "Package saved. Stripe product sync is skipped in demo mode."
          : data.stripe_price_id
            ? `Saved and linked to Stripe (${data.stripe_price_id}).`
            : "Package saved.",
      );
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-2xl">New package</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Package name</Label>
            <Input id="name" name="name" required className="h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" required rows={3} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="price">Price (GBP)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              min={1}
              step="1"
              required
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="features">Features, one per line</Label>
            <Textarea id="features" name="features" rows={4} />
          </div>
          <Label className="gap-2">
            <input type="checkbox" name="sync_stripe" defaultChecked={!demo} disabled={demo} />
            {demo
              ? "Stripe product sync waits until the real account is connected"
              : "Create Stripe product/price"}
          </Label>
          {message && <p className="text-sm text-primary">{message}</p>}
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Saving…" : "Save package"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
