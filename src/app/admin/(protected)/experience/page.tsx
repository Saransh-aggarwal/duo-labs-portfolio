import { getAdminPortfolio } from "@/lib/portfolio";
import { ExperienceManager } from "@/components/admin/ExperienceManager";

export default async function AdminExperiencePage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          CAMPAIGN LOG
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Experience
        </h1>
      </div>
      <ExperienceManager experiences={data.experiences} />
    </div>
  );
}
