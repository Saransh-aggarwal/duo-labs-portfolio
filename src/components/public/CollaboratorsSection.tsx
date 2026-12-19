import { ArrowUpRight, Quote } from "lucide-react";
import type { Collaborator } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export function CollaboratorsSection({
  collaborators,
}: {
  collaborators: Collaborator[];
}) {
  if (collaborators.length === 0) return null;

  return (
    <section
      id="collaborators"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <ScrollReveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
              NETWORK & TESTIMONIALS
            </p>
            <h2 className="font-display-retro mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              People We Work With
            </h2>
          </div>
          <span className="hw-well tabular px-3 py-1 font-mono text-xs font-bold text-[var(--ink-muted)]">
            {collaborators.length} {collaborators.length === 1 ? "ALLY" : "ALLIES"}
          </span>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {collaborators.map((ally, idx) => (
          <ScrollReveal key={ally.id} delay={idx * 0.06} className="h-full">
            <article className="hw-card flex h-full flex-col justify-between p-6">
              {ally.quote && (
                <div className="mb-5">
                  <Quote
                    className="mb-2 h-5 w-5 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <blockquote className="text-base leading-relaxed text-[var(--ink)]">
                    “{ally.quote}”
                  </blockquote>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t-2 border-[var(--border-subtle)] pt-4">
                <div className="flex items-center gap-3">
                  {ally.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ally.avatarUrl}
                      alt={ally.name}
                      className="h-10 w-10 border-2 border-[var(--border)] object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface-recessed)] font-mono text-xs font-bold text-[var(--ink)]">
                      {ally.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-[var(--ink)]">{ally.name}</p>
                    <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                      {ally.role}
                      {ally.company ? ` · ${ally.company}` : ""}
                    </p>
                  </div>
                </div>

                {ally.websiteUrl && (
                  <a
                    href={ally.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${ally.name}`}
                    className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
