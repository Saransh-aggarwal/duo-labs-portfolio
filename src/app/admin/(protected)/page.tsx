import Link from "next/link";
import { ArrowRight, Database } from "lucide-react";
import { getAdminPortfolio } from "@/lib/portfolio";
import { VisibilityBar } from "@/components/admin/VisibilityBar";

export default async function AdminDashboardPage() {
  const { data, visibility, storageMode } = await getAdminPortfolio();

  const stats = [
    {
      label: "Team Members",
      value: `${visibility.counts.party.published} / ${visibility.counts.party.total}`,
      href: "/admin/team",
    },
    {
      label: "Projects",
      value: `${visibility.counts.projects.published} / ${visibility.counts.projects.total}`,
      href: "/admin/projects",
    },
    {
      label: "Experience",
      value: `${visibility.counts.experience.published} / ${visibility.counts.experience.total}`,
      href: "/admin/experience",
    },
    {
      label: "Allies",
      value: `${visibility.counts.collaborators.published} / ${visibility.counts.collaborators.total}`,
      href: "/admin/collaborators",
    },
    {
      label: "Unread Messages",
      value: `${visibility.counts.contact.unreadMessages}`,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
            OVERVIEW
          </p>
          <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Studio Dashboard
          </h1>
        </div>

        <span className="hw-well inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-[var(--ink)]">
          <Database className="h-3.5 w-3.5 text-[var(--primary)]" />
          <span>
            Storage:{" "}
            {storageMode === "postgres"
              ? "Neon Postgres"
              : storageMode === "json-local"
              ? "Local JSON (Zero-Config)"
              : "In-Memory Demo"}
          </span>
        </span>
      </div>

      {storageMode !== "postgres" && (
        <div className="hw-well border-[var(--status-limited)] px-4 py-3 font-mono text-xs text-[var(--ink)]">
          <strong className="uppercase text-[var(--status-limited)]">
            Temp Storage Active:
          </strong>{" "}
          No Postgres URL detected in this deployment&apos;s Environment Variables.
          Connect Neon in <strong>Vercel → Storage → Connect to Project</strong>,
          then <strong>Redeploy</strong> to persist all changes automatically.
        </div>
      )}

      <VisibilityBar visibility={visibility} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className="hw-card group flex items-center justify-between p-5 hover:border-[var(--primary)]"
          >
            <div>
              <p className="font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                {stat.label}
              </p>
              <p className="tabular mt-1 text-2xl font-bold text-[var(--ink)]">
                {stat.value}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
          </Link>
        ))}
      </div>

      <div className="hw-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Recent Inquiries
          </h2>
          <Link
            href="/admin/messages"
            className="font-mono text-xs font-bold uppercase text-[var(--primary)] hover:underline"
          >
            View All →
          </Link>
        </div>

        {data.messages.length === 0 ? (
          <p className="mt-3 font-mono text-xs text-[var(--ink-muted)]">
            No inquiries yet. Submissions from the contact form appear here.
          </p>
        ) : (
          <div className="mt-4 divide-y-2 divide-[var(--border-subtle)]">
            {data.messages.slice(0, 4).map((msg) => (
              <div
                key={msg.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-[var(--ink)]">
                    {msg.senderName}{" "}
                    <span className="font-mono text-xs font-normal text-[var(--ink-muted)]">
                      ({msg.senderEmail})
                    </span>
                  </p>
                  <p className="line-clamp-1 text-xs text-[var(--ink-muted)]">
                    {msg.brief}
                  </p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase text-[var(--primary)]">
                  {msg.isRead ? "Read" : "New"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
