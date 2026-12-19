import { ArrowRight, Layers, Mail } from "lucide-react";
import type { Project, StudioSettings, VisibilityManifest } from "@/lib/types";
import { HeroShowcase } from "./HeroShowcase";

interface HeroSectionProps {
  settings: StudioSettings;
  memberCount: number;
  projects: Project[];
  visibility: VisibilityManifest;
}

const statusColorMap = {
  open: "var(--status-open)",
  limited: "var(--status-limited)",
  booked: "var(--status-booked)",
};

export function HeroSection({
  settings,
  memberCount,
  projects,
  visibility,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12"
    >
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left Compact Hero Module */}
        <div className="hw-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              {settings.location || "INDEPENDENT COLLECTIVE"}
              {memberCount > 0 && (
                <span className="text-[var(--ink-muted)]">
                  {" "}
                  · {memberCount} {memberCount === 1 ? "BUILDER" : "BUILDERS"}
                </span>
              )}
            </p>

            <h1 className="font-display-retro mt-3 text-3xl leading-[1.14] font-bold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-[42px]">
              {settings.tagline}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {settings.heroSubtitle}
            </p>

            {settings.studioNote && (
              <p className="hw-well mt-4 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[var(--ink-muted)]">
                {settings.studioNote}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {visibility.sections.contact && (
                <a href="#contact" className="hw-btn hw-btn-primary px-5 py-2.5">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Start a Project</span>
                </a>
              )}
              {visibility.sections.projects && (
                <a href="#projects" className="hw-btn hw-btn-surface px-5 py-2.5">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--border-subtle)] pt-3.5 font-mono text-xs font-bold uppercase">
              <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: statusColorMap[settings.availabilityStatus],
                  }}
                />
                {settings.availabilityLabel}
              </span>
              <span className="tabular text-[var(--ink-muted)]">
                {projects.length > 0
                  ? `${projects.length} SHIPPED BUILDS`
                  : "PORTFOLIO IN SETUP"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Interactive Featured Build Deck */}
        <div className="lg:col-span-5">
          <HeroShowcase projects={projects} />
        </div>
      </div>
    </section>
  );
}
