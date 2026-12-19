"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Layers, Mail } from "lucide-react";
import type { Member, Project, StudioSettings, VisibilityManifest } from "@/lib/types";
import { HeroCapabilitiesPanel } from "./HeroCapabilitiesPanel";

interface HeroSectionProps {
  settings: StudioSettings;
  members: Member[];
  projects: Project[];
  visibility: VisibilityManifest;
}

const statusColorMap = {
  open: "var(--status-open)",
  limited: "var(--status-limited)",
  booked: "var(--status-booked)",
};

const FOCUS_TRACKS = [
  "AI Agents & LLM Workflows",
  "Next.js & High-Speed Web Apps",
  "Realtime APIs & Cloud Systems",
  "Custom SaaS MVPs & Admin Panels",
];

export function HeroSection({
  settings,
  members,
  projects,
  visibility,
}: HeroSectionProps) {
  const [trackIndex, setTrackIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setTrackIndex((i) => (i + 1) % FOCUS_TRACKS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12"
    >
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left Dynamic Studio Intro */}
        <div className="hw-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              {settings.location || "INDEPENDENT COLLECTIVE"}
              {members.length > 0 && (
                <span className="text-[var(--ink-muted)]">
                  {" "}
                  · {members.length} {members.length === 1 ? "BUILDER" : "BUILDERS"}
                </span>
              )}
            </p>

            <h1 className="font-display-retro mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-[42px]">
              {settings.tagline}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {settings.heroSubtitle}
            </p>

            {/* Dynamic Live Focus Line */}
            <div className="hw-well mt-5 flex flex-wrap items-center gap-2 px-3.5 py-2.5 font-mono text-xs">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: "var(--status-open)" }}
              />
              <span className="font-bold uppercase text-[var(--ink-muted)]">
                Currently Shipping:
              </span>
              <span
                key={trackIndex}
                className="font-bold text-[var(--ink)]"
              >
                {FOCUS_TRACKS[trackIndex]}
              </span>
            </div>

            {settings.studioNote && (
              <p className="mt-4 font-mono text-xs leading-relaxed text-[var(--ink-muted)]">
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
                  <span>Explore Work</span>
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
                AI · WEB · CLOUD SYSTEMS
              </span>
            </div>
          </div>
        </div>

        {/* Right Interactive Capabilities Console */}
        <div className="lg:col-span-5">
          <HeroCapabilitiesPanel projects={projects} members={members} />
        </div>
      </div>
    </section>
  );
}
