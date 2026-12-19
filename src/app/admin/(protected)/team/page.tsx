import { getAdminPortfolio } from "@/lib/portfolio";
import { TeamManager } from "@/components/admin/TeamManager";

export default async function AdminTeamPage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          PARTY ROSTER
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Team Members
        </h1>
      </div>
      <TeamManager members={data.members} />
    </div>
  );
}
