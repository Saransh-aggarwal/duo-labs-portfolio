import { ArrowRight, Layers, Mail } from "lucide-react";
import type { StudioSettings, VisibilityManifest } from "@/lib/types";
import { CoOpAutomaton } from "@/components/motion/CoOpAutomaton";

interface HeroSectionProps {
  settings: StudioSettings;
  memberCount: number;
  projectCount: number;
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
  projectCount,
  visibility,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16"
    >
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Hero Module */}
        <div className="hw-card flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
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

            <h1 className="font-display-retro mt-4 text-3xl leading-[1.16] font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
              {settings.tagline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              {settings.heroSubtitle}
            </p>

            {settings.studioNote && (
              <p className="hw-well mt-5 px-4 py-3 font-mono text-xs leading-relaxed text-[var(--ink-muted)]">
                {settings.studioNote}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              {visibility.sections.contact && (
                <a href="#contact" className="hw-btn hw-btn-primary px-5 py-3">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Start a Project</span>
                </a>
              )}
              {visibility.sections.projects && (
                <a href="#projects" className="hw-btn hw-btn-surface px-5 py-3">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--border-subtle)] pt-4 font-mono text-xs font-bold uppercase">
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
                {projectCount > 0 ? `${projectCount} SHIPPED BUILDS` : "PORTFOLIO IN SETUP"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Interactive Automaton Module */}
        <div className="lg:col-span-5">
          <CoOpAutomaton />
        </div>
      </div>
    </section>
  );
}
