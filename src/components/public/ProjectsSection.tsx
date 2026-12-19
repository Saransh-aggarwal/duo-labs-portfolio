"use client";

import Image from "next/image";
import { ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import type { Project } from "@/lib/types";
import { ParallaxBentoCard } from "@/components/motion/ParallaxBentoCard";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export function ProjectsSection({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <ScrollReveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
              SELECTED WORK
            </p>
            <h2 className="font-display-retro mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              Featured Projects
            </h2>
          </div>
          <span className="hw-well tabular px-3 py-1 font-mono text-xs font-bold text-[var(--ink-muted)]">
            {projects.length} {projects.length === 1 ? "BUILD" : "BUILDS"} LIVE
          </span>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, idx) => (
          <ScrollReveal key={project.id} delay={idx * 0.05} className="h-full">
            <ParallaxBentoCard
              id={`project-card-${project.slug}`}
              className="flex h-full flex-col justify-between"
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    data-parallax-badge=""
                    className="inline-flex border-2 border-[var(--border)] bg-[var(--accent)] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[var(--accent-ink)]"
                  >
                    {project.contributor}
                  </span>
                  <span className="font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                    {project.category}
                  </span>
                </div>

                {project.thumbnailUrl && (
                  <a
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-parallax-media=""
                    className="relative mb-4 block aspect-video w-full overflow-hidden border-2 border-[var(--border)] bg-[var(--surface-recessed)]"
                  >
                    <Image
                      src={project.thumbnailUrl}
                      alt={`${project.title} interface preview`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </a>
                )}

                <h3 className="text-xl font-bold text-[var(--ink)]">
                  <a
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--primary)] hover:underline underline-offset-4"
                  >
                    {project.title}
                  </a>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {project.summary}
                </p>

                {project.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="hw-well px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-[var(--border-subtle)] pt-4">
                  <a
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hw-btn hw-btn-primary px-3 py-1.5 text-[11px]"
                  >
                    <span>Inspect</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hw-btn hw-btn-surface px-3 py-1.5 text-[11px]"
                    >
                      <span>Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hw-btn hw-btn-surface px-3 py-1.5 text-[11px]"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Source</span>
                    </a>
                  )}
                </div>
              </div>
            </ParallaxBentoCard>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
