"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import type { Project } from "@/lib/types";

export function HeroShowcase({ projects }: { projects: Project[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const deckRef = useRef<HTMLDivElement>(null);

  if (projects.length === 0) {
    return (
      <div className="hw-card flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-center">
        <Layers className="mb-3 h-10 w-10 text-[var(--primary)]" aria-hidden="true" />
        <p className="font-display-retro text-base font-bold text-[var(--ink)]">
          Studio Deck Ready
        </p>
        <p className="mt-2 max-w-xs font-mono text-xs text-[var(--ink-muted)]">
          Add projects in the GM Console to spotlight your latest builds here.
        </p>
      </div>
    );
  }

  const safeIndex = activeIndex % projects.length;
  const project = projects[safeIndex];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = deckRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    gsap.to(el, {
      rotateY: px * 5,
      rotateX: -py * 4,
      transformPerspective: 900,
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleLeave = () => {
    const el = deckRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % projects.length);

  return (
    <div
      id="hero-showcase"
      ref={deckRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ transformStyle: "preserve-3d" }}
      className="hw-card flex h-full flex-col justify-between p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: "var(--primary)" }}
          />
          FEATURED DECK // {String(safeIndex + 1).padStart(2, "0")}
        </span>

        {projects.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous featured project"
              className="hw-btn hw-btn-surface h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next featured project"
              className="hw-btn hw-btn-surface h-7 w-7 p-0"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {project.thumbnailUrl && (
        <a
          href={`/projects/${project.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block aspect-[16/10] w-full overflow-hidden border-2 border-[var(--border)] bg-[var(--surface-recessed)]"
        >
          <Image
            src={project.thumbnailUrl}
            alt={`${project.title} preview`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute top-2.5 left-2.5 border-2 border-[var(--border)] bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]">
            {project.contributor}
          </span>
        </a>
      )}

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--ink)]">{project.title}</h2>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
            {project.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="hw-well px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <a
            href={`/projects/${project.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hw-btn hw-btn-primary px-3 py-1.5 text-[11px]"
          >
            <span>Inspect</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {projects.length > 1 && (
        <div className="mt-3 flex gap-1.5" aria-label="Select featured project">
          {projects.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show ${p.title}`}
              className="h-1.5 flex-1 border border-[var(--border)] transition-colors"
              style={{
                backgroundColor:
                  idx === safeIndex ? "var(--primary)" : "var(--surface-recessed)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
