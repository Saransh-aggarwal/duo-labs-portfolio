"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import type { SectionKey, VisibilityManifest } from "@/lib/types";
import { toggleSectionVisibilityAction } from "@/app/admin/actions";

export function VisibilityBar({ visibility }: { visibility: VisibilityManifest }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const entries: Array<{
    key: SectionKey;
    label: string;
    live: boolean;
    enabled: boolean;
    detail: string;
  }> = [
    {
      key: "party",
      label: "Team",
      live: visibility.sections.party,
      enabled: visibility.toggles.party,
      detail: `${visibility.counts.party.published} published`,
    },
    {
      key: "projects",
      label: "Projects",
      live: visibility.sections.projects,
      enabled: visibility.toggles.projects,
      detail: `${visibility.counts.projects.published} published`,
    },
    {
      key: "experience",
      label: "Experience",
      live: visibility.sections.experience,
      enabled: visibility.toggles.experience,
      detail: `${visibility.counts.experience.published} published`,
    },
    {
      key: "collaborators",
      label: "Allies",
      live: visibility.sections.collaborators,
      enabled: visibility.toggles.collaborators,
      detail: `${visibility.counts.collaborators.published} published`,
    },
    {
      key: "contact",
      label: "Contact",
      live: visibility.sections.contact,
      enabled: visibility.toggles.contact,
      detail: visibility.counts.contact.configured ? "configured" : "no email/form",
    },
  ];

  const handleToggle = (key: SectionKey, nextEnabled: boolean) => {
    startTransition(async () => {
      await toggleSectionVisibilityAction(key, nextEnabled);
      router.refresh();
    });
  };

  return (
    <div id="admin-visibility-bar" className="hw-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
          Live Frontend Visibility & Master Toggles
        </p>
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          Click any toggle to turn a section ON/OFF immediately
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {entries.map((entry) => {
          const stateText = entry.live
            ? "LIVE"
            : !entry.enabled
            ? "OFF"
            : "HIDDEN";
          return (
            <button
              key={entry.key}
              type="button"
              disabled={isPending}
              data-visibility-pill={entry.key}
              data-visibility-state={entry.live ? "live" : "hidden"}
              onClick={() => handleToggle(entry.key, !entry.enabled)}
              title={
                entry.enabled
                  ? `Click to turn ${entry.label} section OFF`
                  : `Click to turn ${entry.label} section ON`
              }
              className="hw-btn h-auto gap-2 px-3 py-2 text-left text-xs"
              style={{
                borderColor: entry.live ? "var(--status-open)" : "var(--status-limited)",
                backgroundColor: entry.live
                  ? "var(--status-bg)"
                  : "var(--surface-recessed)",
                color: "var(--ink)",
              }}
            >
              {entry.live ? (
                <Eye className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--status-open)" }} />
              ) : (
                <EyeOff
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--status-limited)" }}
                />
              )}
              <span>
                {entry.label}: {stateText}
              </span>
              <span className="text-[10px] font-normal text-[var(--ink-muted)]">
                ({entry.detail})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
