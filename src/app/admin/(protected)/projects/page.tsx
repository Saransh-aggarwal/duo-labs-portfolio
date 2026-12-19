import { getAdminPortfolio } from "@/lib/portfolio";
import { ProjectsManager } from "@/components/admin/ProjectsManager";

export default async function AdminProjectsPage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          PORTFOLIO BUILDS
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Projects
        </h1>
      </div>
      <ProjectsManager projects={data.projects} />
    </div>
  );
}
