"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { OrderStatus } from "@/lib/types";

const OPTIONS: OrderStatus[] = ["pending", "paid", "cancelled", "refunded"];

export function AdminOrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatus>(status);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      setMessage("Status updated.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="status" className="text-muted-foreground">
          Status
        </Label>
        <select
          id="status"
          value={value}
          onChange={(e) => setValue(e.target.value as OrderStatus)}
          className="h-10 border border-border bg-muted/40 px-3 text-sm text-foreground"
        >
          {OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" disabled={loading || value === status}>
        {loading ? "Saving…" : "Update status"}
      </Button>
    </form>
  );
}
