import { AdminHomepageForm } from "@/components/admin/AdminHomepageForm";
import { getHomepageContent } from "@/lib/content";

export const metadata = { title: "Homepage — Admin" };

export default async function AdminHomepagePage() {
  const content = await getHomepageContent();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Site
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-foreground">
          Homepage
        </h1>
        <p className="mt-3 text-muted-foreground">
          Edit homepage section copy. Hero brand title stays Bomak Studios; tagline
          lives in Settings. Featured images still come from portfolio covers.
        </p>
      </div>
      <AdminHomepageForm content={content} />
    </div>
  );
}
