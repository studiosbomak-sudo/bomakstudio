import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPortfolioDeleteButton } from "@/components/admin/AdminPortfolioDeleteButton";
import { AdminPortfolioForm } from "@/components/admin/AdminPortfolioForm";
import { AdminPortfolioMediaForm } from "@/components/admin/AdminPortfolioMediaForm";
import {
  getAdminPortfolioProject,
  getPortfolioMedia,
} from "@/lib/content";

export const metadata = { title: "Edit portfolio — Admin" };

export default async function AdminPortfolioEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getAdminPortfolioProject(id);
  if (!project) notFound();

  const media = await getPortfolioMedia(project.id, project.slug);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/portfolio"
            className="text-sm text-muted-foreground hover:text-primary"
          >
            ← Portfolio
          </Link>
          <h1 className="mt-3 font-display text-3xl text-foreground">{project.title}</h1>
        </div>
        <AdminPortfolioDeleteButton projectId={project.id} />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <AdminPortfolioForm project={project} />
        <AdminPortfolioMediaForm projectId={project.id} media={media} />
      </div>
    </div>
  );
}
