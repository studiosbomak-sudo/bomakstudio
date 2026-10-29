import { AdminFaqForm } from "@/components/admin/AdminFaqForm";
import { getFaqContent } from "@/lib/content";

export const metadata = { title: "FAQ — Admin" };

export default async function AdminFaqPage() {
  const content = await getFaqContent();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Site
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-foreground">
          FAQ
        </h1>
        <p className="mt-3 text-muted-foreground">
          Edit FAQ hero copy and the category/question JSON document.
        </p>
      </div>
      <AdminFaqForm content={content} />
    </div>
  );
}
