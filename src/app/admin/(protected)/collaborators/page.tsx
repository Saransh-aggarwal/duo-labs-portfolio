import { getAdminPortfolio } from "@/lib/portfolio";
import { CollaboratorsManager } from "@/components/admin/CollaboratorsManager";

export default async function AdminCollaboratorsPage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          ALLIES & CLIENTS
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          People We Work With
        </h1>
      </div>
      <CollaboratorsManager collaborators={data.collaborators} />
    </div>
  );
}
