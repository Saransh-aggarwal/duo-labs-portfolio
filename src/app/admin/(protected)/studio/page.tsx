import { getAdminPortfolio } from "@/lib/portfolio";
import { StudioManager } from "@/components/admin/StudioManager";

export default async function AdminStudioPage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          CONFIGURATION
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Studio Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Clearing email, booking URL, and disabling the form hides the Contact tab
          automatically.
        </p>
      </div>
      <StudioManager settings={data.settings} />
    </div>
  );
}
