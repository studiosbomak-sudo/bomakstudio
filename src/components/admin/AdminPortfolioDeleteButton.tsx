"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AdminPortfolioDeleteButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    if (!window.confirm("Delete this portfolio project and its media?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/portfolio?id=${projectId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      router.push("/admin/portfolio");
      router.refresh();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="border-red-400/40 text-red-300 hover:bg-red-500/10"
      disabled={loading}
      onClick={onDelete}
    >
      {loading ? "Deleting…" : "Delete project"}
    </Button>
  );
}
