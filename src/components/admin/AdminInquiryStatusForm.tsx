"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { InquiryStatus } from "@/lib/types";

const OPTIONS: InquiryStatus[] = ["unread", "read", "archived"];

export function AdminInquiryStatusForm({
  inquiryId,
  status,
}: {
  inquiryId: string;
  status: InquiryStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(next: InquiryStatus) {
    if (next === status) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inquiryId, status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={option === status ? "default" : "outline"}
          className={
            option === status
              ? undefined
              : "border-border text-foreground hover:bg-muted"
          }
          disabled={loading}
          onClick={() => updateStatus(option)}
        >
          {option}
        </Button>
      ))}
    </div>
  );
}
