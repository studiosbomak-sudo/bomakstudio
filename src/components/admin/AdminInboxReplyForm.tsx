"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AdminInboxReplyForm({ inquiryId }: { inquiryId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setLoading(true);
    setMessage(null);
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryId,
          body: form.get("body"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reply");

      if (data.emailSent) {
        setMessage("Reply saved and emailed.");
      } else {
        setMessage(
          `Reply saved. Email not sent${data.emailError ? `: ${data.emailError}` : " (add RESEND_API_KEY)."}`,
        );
      }
      formEl.reset();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to reply");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="body" className="text-muted-foreground">
          Reply
        </Label>
        <Textarea
          id="body"
          name="body"
          required
          rows={6}
          className="border-border bg-muted/40 text-foreground"
          placeholder="Write your reply…"
        />
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Sending…" : "Send reply"}
      </Button>
    </form>
  );
}
