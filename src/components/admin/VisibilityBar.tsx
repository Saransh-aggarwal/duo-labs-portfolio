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
    <div id="admin-visibility-bar" className="hw-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] bg-[var(--surface-recessed)] px-4 py-3 sm:px-5">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
          Live Frontend Visibility
        </p>
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          Toggle sections ON or OFF instantly
        </p>
      </div>

      <ul className="divide-y-2 divide-[var(--border-subtle)]">
        {entries.map((entry) => {
          const stateText = entry.live
            ? "LIVE"
            : !entry.enabled
            ? "OFF"
            : "HIDDEN · 0 ITEMS";
          return (
            <li
              key={entry.key}
              data-visibility-pill={entry.key}
              data-visibility-state={entry.live ? "live" : "hidden"}
              className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                {entry.live ? (
                  <Eye
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--status-open)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <EyeOff
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--status-limited)" }}
                    aria-hidden="true"
                  />
                )}
                <span className="font-mono text-sm font-bold uppercase text-[var(--ink)]">
                  {entry.label}
                </span>
                <span
                  className="border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase"
                  style={{
                    borderColor: entry.live
                      ? "var(--status-open)"
                      : "var(--status-limited)",
                    backgroundColor: entry.live
                      ? "var(--status-bg)"
                      : "var(--surface-recessed)",
                    color: "var(--ink)",
                  }}
                >
                  {stateText}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {entry.detail}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={entry.enabled}
                aria-label={`Toggle ${entry.label} section`}
                disabled={isPending}
                onClick={() => handleToggle(entry.key, !entry.enabled)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 disabled:opacity-60"
              >
                <span className="font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                  {entry.enabled ? "ON" : "OFF"}
                </span>
                <span
                  className="relative inline-flex h-6 w-11 items-center border-2 border-[var(--border)] transition-colors"
                  style={{
                    backgroundColor: entry.enabled
                      ? "var(--status-open)"
                      : "var(--surface-recessed)",
                  }}
                >
                  <span
                    className="inline-block h-4 w-4 border border-[var(--border)] bg-[var(--surface)] transition-transform duration-150"
                    style={{
                      transform: entry.enabled
                        ? "translateX(20px)"
                        : "translateX(2px)",
                    }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
