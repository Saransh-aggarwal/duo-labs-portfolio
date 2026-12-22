import { getAdminPortfolio } from "@/lib/portfolio";
import { getGmailConfigSummary } from "@/lib/mailer";
import { NotificationsManager } from "@/components/admin/NotificationsManager";

export default async function AdminNotificationsPage() {
  const { data } = await getAdminPortfolio();
  const summary = getGmailConfigSummary(data.settings);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          SECURE INTEGRATIONS
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Gmail & Alerts
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Connect your Gmail securely and route inquiry notifications to multiple
          team inboxes.
        </p>
      </div>
      <NotificationsManager summary={summary} />
    </div>
  );
}
