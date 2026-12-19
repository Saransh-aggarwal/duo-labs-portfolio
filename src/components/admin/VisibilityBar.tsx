import { Eye, EyeOff } from "lucide-react";
import type { VisibilityManifest } from "@/lib/types";

export function VisibilityBar({ visibility }: { visibility: VisibilityManifest }) {
  const entries = [
    {
      key: "party",
      label: "Team",
      live: visibility.sections.party,
      detail: `${visibility.counts.party.published} published`,
    },
    {
      key: "projects",
      label: "Projects",
      live: visibility.sections.projects,
      detail: `${visibility.counts.projects.published} published`,
    },
    {
      key: "experience",
      label: "Experience",
      live: visibility.sections.experience,
      detail: `${visibility.counts.experience.published} published`,
    },
    {
      key: "collaborators",
      label: "Allies",
      live: visibility.sections.collaborators,
      detail: `${visibility.counts.collaborators.published} published`,
    },
    {
      key: "contact",
      label: "Contact",
      live: visibility.sections.contact,
      detail: visibility.sections.contact ? "active" : "no email/form",
    },
  ];

  return (
    <div id="admin-visibility-bar" className="hw-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
          Live Frontend Visibility
        </p>
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          Empty sections (0 published) hide automatically from nav & page
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {entries.map((entry) => (
          <div
            key={entry.key}
            data-visibility-pill={entry.key}
            data-visibility-state={entry.live ? "live" : "hidden"}
            className="inline-flex items-center gap-2 border-2 px-3 py-1.5 font-mono text-xs font-bold uppercase"
            style={{
              borderColor: entry.live ? "var(--status-open)" : "var(--status-limited)",
              backgroundColor: entry.live
                ? "var(--status-bg)"
                : "var(--surface-recessed)",
              color: "var(--ink)",
            }}
          >
            {entry.live ? (
              <Eye className="h-3.5 w-3.5" style={{ color: "var(--status-open)" }} />
            ) : (
              <EyeOff
                className="h-3.5 w-3.5"
                style={{ color: "var(--status-limited)" }}
              />
            )}
            <span>
              {entry.label}: {entry.live ? "LIVE" : "HIDDEN"}
            </span>
            <span className="text-[10px] font-normal text-[var(--ink-muted)]">
              ({entry.detail})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
