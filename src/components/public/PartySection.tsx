import { Code2, ExternalLink, Globe, Mail, Phone } from "lucide-react";
import type { Member } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export function PartySection({ members }: { members: Member[] }) {
  if (members.length === 0) return null;

  const gridClass =
    members.length === 1
      ? "grid-cols-1 max-w-2xl"
      : members.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="party" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <ScrollReveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
              {members.length === 1 ? "SOLO BUILDER" : "THE COLLECTIVE"}
            </p>
            <h2 className="font-display-retro mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              {members.length === 1 ? "Meet The Builder" : "Select Your Team"}
            </h2>
          </div>
          <span className="hw-well tabular px-3 py-1 font-mono text-xs font-bold text-[var(--ink-muted)]">
            {members.length} ACTIVE {members.length === 1 ? "SLOT" : "SLOTS"}
          </span>
        </div>
      </ScrollReveal>

      <div className={`grid gap-6 ${gridClass}`}>
        {members.map((member, index) => (
          <ScrollReveal key={member.id} delay={index * 0.06}>
            <article className="hw-card flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="h-12 w-12 border-2 border-[var(--border)] object-cover"
                      />
                    ) : (
                      <div
                        className="font-display-retro flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[var(--border)] text-sm font-bold"
                        style={{
                          backgroundColor:
                            index % 2 === 0 ? "var(--primary)" : "var(--accent)",
                          color:
                            index % 2 === 0
                              ? "var(--primary-ink)"
                              : "var(--accent-ink)",
                        }}
                      >
                        {member.slotLabel || `P${index + 1}`}
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-bold text-[var(--ink)]">
                        {member.name}
                      </h3>
                      <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <span className="hw-well px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ink)]">
                    {member.slotLabel || `P${index + 1}`}
                  </span>
                </div>

                {member.specialty && (
                  <p className="mt-4 font-mono text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                    {member.specialty}
                  </p>
                )}

                {member.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {member.bio}
                  </p>
                )}

                {member.skills.length > 0 && (
                  <div className="mt-5 space-y-2.5">
                    {member.skills.map((skill) => {
                      const filledBlocks = Math.max(
                        1,
                        Math.min(10, Math.round(skill.level / 10))
                      );
                      return (
                        <div key={skill.name} className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase">
                            <span className="text-[var(--ink)]">{skill.name}</span>
                            <span className="tabular text-[var(--ink-muted)]">
                              {skill.level}%
                            </span>
                          </div>
                          <div
                            className="grid grid-cols-10 gap-1"
                            aria-label={`${skill.name} proficiency ${skill.level} percent`}
                          >
                            {Array.from({ length: 10 }).map((_, i) => (
                              <span
                                key={i}
                                className="h-2 border border-[var(--border)]"
                                style={{
                                  backgroundColor:
                                    i < filledBlocks
                                      ? index % 2 === 0
                                        ? "var(--primary)"
                                        : "var(--accent)"
                                      : "var(--surface-recessed)",
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {(member.email ||
                member.phone ||
                member.githubUrl ||
                member.linkedinUrl ||
                member.websiteUrl) && (
                <div className="mt-6 space-y-3 border-t-2 border-[var(--border-subtle)] pt-4">
                  {(member.email || member.phone) && (
                    <div className="space-y-1.5 font-mono text-xs">
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="flex items-center gap-2 text-[var(--ink)] hover:text-[var(--primary)] hover:underline"
                        >
                          <Mail
                            className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{member.email}</span>
                        </a>
                      )}
                      {member.phone && (
                        <a
                          href={`tel:${member.phone.replace(/\s+/g, "")}`}
                          className="flex items-center gap-2 text-[var(--ink)] hover:text-[var(--primary)] hover:underline"
                        >
                          <Phone
                            className="h-3.5 w-3.5 shrink-0 text-[var(--status-open)]"
                            aria-hidden="true"
                          />
                          <span className="tabular">{member.phone}</span>
                        </a>
                      )}
                    </div>
                  )}

                  {(member.githubUrl || member.linkedinUrl || member.websiteUrl) && (
                    <div className="flex flex-wrap gap-2">
                      {member.githubUrl && (
                        <a
                          href={member.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="hw-btn hw-btn-surface px-3 py-1.5 text-[11px]"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {member.linkedinUrl && (
                        <a
                          href={member.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="hw-btn hw-btn-surface px-3 py-1.5 text-[11px]"
                        >
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      {member.websiteUrl && (
                        <a
                          href={member.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="hw-btn hw-btn-surface px-3 py-1.5 text-[11px]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Site</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
