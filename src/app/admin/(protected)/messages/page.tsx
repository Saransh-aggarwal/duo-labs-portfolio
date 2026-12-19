import { getAdminPortfolio } from "@/lib/portfolio";
import { MessagesManager } from "@/components/admin/MessagesManager";

export default async function AdminMessagesPage() {
  const { data } = await getAdminPortfolio();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b-2 border-[var(--border)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          INBOX
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          Client Messages
        </h1>
      </div>
      <MessagesManager messages={data.messages} />
    </div>
  );
}
