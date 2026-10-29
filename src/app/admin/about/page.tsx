import { AdminAboutForm } from "@/components/admin/AdminAboutForm";
import { getAboutContent } from "@/lib/content";

export const metadata = { title: "About — Admin" };

export default async function AdminAboutPage() {
  const content = await getAboutContent();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Site
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-foreground">
          About
        </h1>
        <p className="mt-3 text-muted-foreground">
          Edit the about page story, people, approach, and values. Use image URLs from
          storage or the web.
        </p>
      </div>
      <AdminAboutForm content={content} />
    </div>
  );
}
