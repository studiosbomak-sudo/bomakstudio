import Link from "next/link";
import { AdminPortfolioForm } from "@/components/admin/AdminPortfolioForm";
import { getAdminPortfolioProjects } from "@/lib/content";

export const metadata = { title: "Admin · Portfolio" };

export default async function AdminPortfolioPage() {
  const projects = await getAdminPortfolioProjects();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Content
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Portfolio</h1>
        <p className="mt-3 text-muted-foreground">
          Publish projects, edit details, and manage gallery covers.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <AdminPortfolioForm />
        <div className="space-y-3">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Current projects
          </h2>
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/admin/portfolio/${p.id}`}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:border-primary/40"
            >
              <div>
                <p className="font-medium text-foreground">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.category} · /{p.slug}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  p.published
                    ? "bg-primary/12 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {p.published ? "Live" : "Draft"}
              </span>
            </Link>
          ))}
          {projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No projects yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
