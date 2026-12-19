import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, Cpu, FileText } from "lucide-react";
import { getPublishedPortfolio } from "@/lib/portfolio";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { MermaidViewer } from "@/components/projects/MermaidViewer";
import { MarkdownProse } from "@/components/projects/MarkdownProse";
import { LiveDemoPanel } from "@/components/projects/LiveDemoPanel";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { settings, projects, visibility } = await getPublishedPortfolio();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar studioName={settings.studioName} navItems={visibility.navItems} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {/* Hero Card */}
        <section className="hw-card overflow-hidden">
          {project.thumbnailUrl && (
            <div className="relative aspect-[16/8] w-full border-b-2 border-[var(--border)] bg-[var(--surface-recessed)]">
              <Image
                src={project.thumbnailUrl}
                alt={`${project.title} preview`}
                fill
                priority
                className="object-cover"
              />
            </div>
          )}

          <div className="space-y-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border-2 border-[var(--border)] bg-[var(--accent)] px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]">
                {project.contributor}
              </span>
              <span className="hw-well px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-[var(--ink-muted)]">
                {project.category}
              </span>
            </div>

            <div>
              <h1 className="font-display-retro text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                {project.title}
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--ink-muted)]">
                {project.summary}
              </p>
            </div>

            {project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="hw-well px-2.5 py-1 font-mono text-xs font-bold text-[var(--ink)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t-2 border-[var(--border-subtle)] pt-5">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hw-btn hw-btn-surface px-5 py-2.5"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              )}
              {project.readmeUrl && (
                <a
                  href={project.readmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hw-btn hw-btn-surface px-4 py-2.5"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>README</span>
                </a>
              )}
            </div>

            {project.liveUrl && (
              <div className="border-t-2 border-[var(--border-subtle)] pt-5">
                <LiveDemoPanel liveUrl={project.liveUrl} title={project.title} />
              </div>
            )}
          </div>
        </section>

        {/* Architecture & Interactive Mermaid Diagram */}
        {(project.mermaidDiagram || project.architectureNotes) && (
          <section id="architecture" className="mt-10 space-y-4">
            <div className="border-b-2 border-[var(--border)] pb-3">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--primary)]">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SYSTEM DESIGN</span>
              </p>
              <h2 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
                Architecture & Flow
              </h2>
            </div>

            {project.architectureNotes && (
              <div className="hw-card p-6">
                <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {project.architectureNotes}
                </p>
              </div>
            )}

            {project.mermaidDiagram && (
              <MermaidViewer
                diagram={project.mermaidDiagram}
                title={`${project.title} — System Flow`}
              />
            )}
          </section>
        )}

        {/* Full Description / README */}
        {project.description && (
          <section id="overview" className="mt-10 space-y-4">
            <div className="border-b-2 border-[var(--border)] pb-3">
              <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
                DOCUMENTATION
              </p>
              <h2 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
                Project Details
              </h2>
            </div>
            <div className="hw-card p-6 sm:p-8">
              <MarkdownProse content={project.description} />
            </div>
          </section>
        )}
      </main>

      <Footer settings={settings} navItems={visibility.navItems} />
    </div>
  );
}
