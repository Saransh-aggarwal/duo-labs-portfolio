import type { Experience } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  if (experiences.length === 0) return null;

  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <ScrollReveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
              CAMPAIGN HISTORY
            </p>
            <h2 className="font-display-retro mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              Experience Log
            </h2>
          </div>
          <span className="hw-well tabular px-3 py-1 font-mono text-xs font-bold text-[var(--ink-muted)]">
            {experiences.length} {experiences.length === 1 ? "ENTRY" : "ENTRIES"}
          </span>
        </div>
      </ScrollReveal>

      <div className="relative space-y-5 border-l-2 border-[var(--border)] pl-6 sm:pl-8">
        {experiences.map((exp, idx) => (
          <ScrollReveal key={exp.id} delay={idx * 0.05}>
            <article className="hw-card relative p-5 sm:p-6">
              <span
                className="absolute top-7 -left-[33px] h-3.5 w-3.5 border-2 border-[var(--border)] bg-[var(--accent)] sm:-left-[41px]"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[var(--ink)] sm:text-xl">
                    {exp.role}
                  </h3>
                  <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
                    {exp.organization}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="hw-well tabular px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ink)]">
                    {exp.period}
                  </span>
                  <span className="border-2 border-[var(--border)] bg-[var(--surface-recessed)] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[var(--ink)]">
                    {exp.contributor}
                  </span>
                </div>
              </div>
              {exp.description && (
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {exp.description}
                </p>
              )}
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
