"use client";

import { useEffect, useState } from "react";
import { Bot, Cpu, Globe, Layers } from "lucide-react";
import type { Member, Project } from "@/lib/types";

interface CapabilityDomain {
  key: "ai" | "web" | "systems";
  label: string;
  shortLabel: string;
  icon: typeof Bot;
  headline: string;
  description: string;
  pipeline: [string, string, string];
  deliverables: string[];
  accentColor: string;
}

const DOMAINS: CapabilityDomain[] = [
  {
    key: "ai",
    label: "AI & Agents",
    shortLabel: "AI",
    icon: Bot,
    headline: "Autonomous workflows & LLM-powered products",
    description:
      "We turn models into reliable user-facing apps — structured outputs, tool calling, RAG pipelines, and eval-ready agents.",
    pipeline: ["Prompt", "Router", "Output"],
    deliverables: ["RAG Copilots", "Multi-Step Agents", "Voice / Vision Apps", "API Orchestration"],
    accentColor: "#F59E0B",
  },
  {
    key: "web",
    label: "Web & SaaS",
    shortLabel: "WEB",
    icon: Globe,
    headline: "Fast, tactile interfaces that convert and scale",
    description:
      "From landing pages to full-stack SaaS MVPs with edge caching, responsive motion, and zero-bloat frontend architecture.",
    pipeline: ["Design System", "Next.js RSC", "Edge CDN"],
    deliverables: ["SaaS Dashboards", "Marketing Sites", "Admin CMS Panels", "Interactive UIs"],
    accentColor: "#2563EB",
  },
  {
    key: "systems",
    label: "Cloud & APIs",
    shortLabel: "API",
    icon: Cpu,
    headline: "Resilient backends, databases & real-time sync",
    description:
      "Clean typed APIs, Postgres schemas, webhooks, and live collaboration tooling built for speed and easy handoff.",
    pipeline: ["Typed API", "Queue / Worker", "Neon Postgres"],
    deliverables: ["REST / WebSockets", "Postgres + Drizzle", "Auth & Webhooks", "CI/CD on Vercel"],
    accentColor: "#10B981",
  },
];

function PipelineVisual({ domain }: { domain: CapabilityDomain }) {
  if (domain.key === "ai") {
    return (
      <div
        data-pipeline-kind="ai"
        className="hw-well space-y-2.5 p-3"
      >
        <div className="relative flex items-center justify-between gap-2">
          {/* Connecting track with slow neural pulse */}
          <div className="pointer-events-none absolute top-1/2 right-4 left-4 h-1 -translate-y-1/2 overflow-hidden bg-[var(--border-subtle)]">
            <div
              className="duo-ai-beam h-full w-1/4"
              style={{ backgroundColor: domain.accentColor }}
            />
          </div>
          {domain.pipeline.map((step) => (
            <span
              key={step}
              className="relative z-10 border-2 border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-bold uppercase text-[var(--ink)]"
            >
              {step}
            </span>
          ))}
        </div>
        <p className="font-mono text-[10px] text-[var(--ink-muted)]">
          Multi-step reasoning loop · tool verification
        </p>
      </div>
    );
  }

  if (domain.key === "web") {
    return (
      <div
        data-pipeline-kind="web"
        className="hw-well space-y-2 p-3"
      >
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase text-[var(--ink)]">
          <span>{domain.pipeline[0]}</span>
          <span className="text-[var(--ink-muted)]">→</span>
          <span>{domain.pipeline[1]}</span>
          <span className="text-[var(--ink-muted)]">→</span>
          <span>{domain.pipeline[2]}</span>
        </div>
        <div className="grid grid-cols-12 gap-1" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="duo-web-seg h-2 border border-[var(--border)]"
              style={{
                backgroundColor: domain.accentColor,
                animationDelay: `${(i * 0.28).toFixed(2)}s`,
              }}
            />
          ))}
        </div>
        <p className="font-mono text-[10px] text-[var(--ink-muted)]">
          Segmented edge build · progressive hydration
        </p>
      </div>
    );
  }

  return (
    <div
      data-pipeline-kind="systems"
      className="hw-well space-y-2 p-3"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase text-[var(--ink)]">
        <span>{domain.pipeline[0]}</span>
        <span className="text-[var(--ink-muted)]">⇄</span>
        <span>{domain.pipeline[2]}</span>
      </div>
      {/* Dual-lane Request / Response sync */}
      <div className="space-y-1.5" aria-hidden="true">
        <div className="flex items-center gap-2">
          <span className="w-8 font-mono text-[9px] font-bold uppercase text-[var(--ink-muted)]">
            REQ
          </span>
          <div className="relative h-1.5 flex-1 overflow-hidden bg-[var(--border-subtle)]">
            <div
              className="duo-api-req-pkt h-full w-1/5"
              style={{ backgroundColor: domain.accentColor }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 font-mono text-[9px] font-bold uppercase text-[var(--ink-muted)]">
            ACK
          </span>
          <div className="relative h-1.5 flex-1 overflow-hidden bg-[var(--border-subtle)]">
            <div
              className="duo-api-res-pkt h-full w-1/5"
              style={{ backgroundColor: "#38BDF8" }}
            />
          </div>
        </div>
      </div>
      <p className="font-mono text-[10px] text-[var(--ink-muted)]">
        Full-duplex sync · typed payloads
      </p>
    </div>
  );
}

export function HeroCapabilitiesPanel({
  projects,
  members,
}: {
  projects: Project[];
  members: Member[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % DOMAINS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const active = DOMAINS[activeIdx];
  const Icon = active.icon;
  const uniqueTechCount = new Set(
    projects.flatMap((p) => p.techStack.map((t) => t.toLowerCase()))
  ).size;

  return (
    <div
      id="hero-capabilities"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="hw-card flex h-full flex-col justify-between p-5 sm:p-6"
    >
      {/* Top Status Bar */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: active.accentColor }}
          />
          <span>WHAT WE BUILD // LIVE</span>
        </div>

        <div
          className="inline-flex items-center gap-1.5 border-2 border-[var(--border)] bg-[var(--surface-recessed)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--ink)]"
          title="Active domain mode"
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: active.accentColor }}
          />
          <span>{active.shortLabel}</span>
        </div>
      </div>

      {/* Interactive Domain Tabs */}
      <div
        role="tablist"
        aria-label="Studio capabilities"
        className="mt-4 grid grid-cols-3 gap-2"
      >
        {DOMAINS.map((domain, idx) => {
          const TabIcon = domain.icon;
          const isSelected = idx === activeIdx;
          return (
            <button
              key={domain.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-cap-tab={domain.key}
              onClick={() => {
                setActiveIdx(idx);
                setPaused(true);
              }}
              className="hw-btn h-10 gap-1.5 px-2 text-[10px] sm:text-[11px]"
              style={{
                backgroundColor: isSelected ? "var(--primary)" : "var(--surface)",
                color: isSelected ? "var(--primary-ink)" : "var(--ink)",
              }}
            >
              <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{domain.shortLabel}</span>
              <span className="hidden truncate sm:inline">{domain.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Capability Details */}
      <div key={active.key} className="my-5 flex-1 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[var(--border)] shadow-[2px_2px_0_0_var(--shadow-color)]"
            style={{ backgroundColor: active.accentColor, color: "#0D0E12" }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold leading-snug text-[var(--ink)] sm:text-lg">
              {active.headline}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
              {active.description}
            </p>
          </div>
        </div>

        {/* Distinct Per-Domain Animated Pipeline */}
        <PipelineVisual domain={active} />

        {/* Deliverable Pills */}
        <div className="grid grid-cols-2 gap-2">
          {active.deliverables.map((item) => (
            <div
              key={item}
              className="border-2 border-[var(--border-subtle)] bg-[var(--bg)] px-2.5 py-2 font-mono text-[11px] font-semibold text-[var(--ink)]"
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Live Portfolio Telemetry Footer */}
      <div className="grid grid-cols-3 gap-2 border-t-2 border-[var(--border-subtle)] pt-3 text-center font-mono">
        <div className="hw-well py-2">
          <p className="tabular text-sm font-bold text-[var(--ink)]">
            {members.length || 2}
          </p>
          <p className="text-[10px] uppercase text-[var(--ink-muted)]">Builders</p>
        </div>
        <div className="hw-well py-2">
          <p className="tabular text-sm font-bold text-[var(--ink)]">
            {projects.length}
          </p>
          <p className="text-[10px] uppercase text-[var(--ink-muted)]">Projects</p>
        </div>
        <div className="hw-well py-2">
          <p className="tabular inline-flex items-center justify-center gap-1 text-sm font-bold text-[var(--ink)]">
            <Layers className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            {Math.max(uniqueTechCount, 6)}+
          </p>
          <p className="text-[10px] uppercase text-[var(--ink-muted)]">Stack</p>
        </div>
      </div>
    </div>
  );
}
