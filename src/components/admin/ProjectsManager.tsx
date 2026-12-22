"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { MAX_IMAGE_BYTES, normalizeThumbnail } from "@/lib/thumbnail";
import { useRouter } from "next/navigation";
import {
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Project } from "@/lib/types";
import {
  deleteProjectAction,
  saveProjectAction,
  toggleProjectPublishedAction,
} from "@/app/admin/actions";

export function ProjectsManager({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Controlled fields so GitHub README fetch populates cleanly
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web App");
  const [contributor, setContributor] = useState<Project["contributor"]>("CO-OP");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [techStackText, setTechStackText] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [readmeUrl, setReadmeUrl] = useState("");
  const [architectureNotes, setArchitectureNotes] = useState("");
  const [mermaidDiagram, setMermaidDiagram] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");

  const preview = normalizeThumbnail(thumbUrl);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fetchingReadme, setFetchingReadme] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setCategory("Web App");
    setContributor("CO-OP");
    setSummary("");
    setDescription("");
    setTechStackText("");
    setLiveUrl("");
    setRepoUrl("");
    setReadmeUrl("");
    setArchitectureNotes("");
    setMermaidDiagram("");
    setPreviewFailed(false);
    setThumbUrl("");
    setShowForm(true);
    setFeedback("");
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setTitle(project.title);
    setCategory(project.category);
    setContributor(project.contributor);
    setSummary(project.summary);
    setDescription(project.description);
    setTechStackText(project.techStack.join(", "));
    setLiveUrl(project.liveUrl);
    setRepoUrl(project.repoUrl);
    setReadmeUrl(project.readmeUrl || "");
    setArchitectureNotes(project.architectureNotes || "");
    setMermaidDiagram(project.mermaidDiagram || "");
    setPreviewFailed(false);
    setThumbUrl(project.thumbnailUrl);
    setShowForm(true);
    setFeedback("");
  };

  const handleFetchReadme = async () => {
    if (!repoUrl.trim()) {
      setFeedback("Enter a GitHub repository URL first.");
      return;
    }
    setFetchingReadme(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin/fetch-readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      const json = (await res.json()) as {
        error?: string;
        title?: string;
        summary?: string;
        description?: string;
        techStack?: string[];
        liveUrl?: string;
        readmeUrl?: string;
        architectureNotes?: string;
        mermaidDiagram?: string;
      };
      if (!res.ok) {
        setFeedback(json.error || "Could not fetch README.");
      } else {
        if (json.title && !title) setTitle(json.title);
        if (json.summary) setSummary(json.summary);
        if (json.description) setDescription(json.description);
        if (json.techStack?.length) setTechStackText(json.techStack.join(", "));
        if (json.liveUrl) setLiveUrl(json.liveUrl);
        if (json.readmeUrl) setReadmeUrl(json.readmeUrl);
        if (json.architectureNotes) setArchitectureNotes(json.architectureNotes);
        if (json.mermaidDiagram) setMermaidDiagram(json.mermaidDiagram);
        setFeedback(
          `Fetched README${json.mermaidDiagram ? " + Mermaid diagram" : ""}! Review and save.`
        );
      }
    } catch {
      setFeedback("Network error fetching README.");
    } finally {
      setFetchingReadme(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (file.size > MAX_IMAGE_BYTES) {
      setFeedback("Image must be 2 MB or smaller.");
      return;
    }
    setUploading(true);
    setFeedback("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setFeedback(json.error || "Upload failed.");
      } else {
        setPreviewFailed(false);
        setThumbUrl(json.url);
        setFeedback("Image uploaded.");
      }
    } catch {
      setFeedback("Upload error.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (uploading) return;
    const formData = new FormData(e.currentTarget);
    formData.set("title", title);
    formData.set("category", category);
    formData.set("contributor", contributor);
    formData.set("summary", summary);
    formData.set("description", description);
    formData.set("techStackText", techStackText);
    formData.set("liveUrl", liveUrl);
    formData.set("repoUrl", repoUrl);
    formData.set("readmeUrl", readmeUrl);
    formData.set("architectureNotes", architectureNotes);
    formData.set("mermaidDiagram", mermaidDiagram);
    formData.set("thumbnailUrl", thumbUrl);

    startTransition(async () => {
      const res = await saveProjectAction(formData);
      if (res.error) {
        setFeedback(res.error);
      } else {
        setShowForm(false);
        setEditing(null);
        setFeedback("Project saved and frontend refreshed.");
        router.refresh();
      }
    });
  };

  const handleToggle = (project: Project) => {
    startTransition(async () => {
      await toggleProjectPublishedAction(project.id, !project.published);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteProjectAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Paste a GitHub repo URL to auto-import details & Mermaid diagrams from README.md.
        </p>
        <button type="button" disabled={uploading} onClick={openNew} className="hw-btn hw-btn-accent px-4 py-2">
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {feedback && (
        <p className="hw-well px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]">
          {feedback}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="hw-card space-y-4 p-6">
          <div className="flex items-center justify-between border-b-2 border-[var(--border-subtle)] pb-3">
            <h2 className="font-mono text-sm font-bold uppercase text-[var(--ink)]">
              {editing ? `Edit ${editing.title}` : "Add New Project"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="hw-btn hw-btn-surface h-8 w-8 p-0"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input type="hidden" name="id" defaultValue={editing?.id ?? ""} />

          {/* GitHub README Fetcher Bar */}
          <div className="hw-well space-y-2 p-3">
            <label htmlFor="p-repo" className="hw-label mb-1">
              GitHub Repository URL (Optional — Auto-Fetch README)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="p-repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                className="hw-input flex-1"
              />
              <button
                type="button"
                disabled={fetchingReadme}
                onClick={handleFetchReadme}
                className="hw-btn hw-btn-primary shrink-0 px-4 py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{fetchingReadme ? "Fetching..." : "Fetch README"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-title" className="hw-label">
                Project Title *
              </label>
              <input
                id="p-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="hw-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-cat" className="hw-label">
                  Category
                </label>
                <input
                  id="p-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="hw-input"
                />
              </div>
              <div>
                <label htmlFor="p-contrib" className="hw-label">
                  Attribution
                </label>
                <select
                  id="p-contrib"
                  value={contributor}
                  onChange={(e) =>
                    setContributor(e.target.value as Project["contributor"])
                  }
                  className="hw-input"
                >
                  <option value="CO-OP">CO-OP</option>
                  <option value="P1">P1</option>
                  <option value="P2">P2</option>
                  <option value="SOLO">SOLO</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="p-summary" className="hw-label">
              Short Summary *
            </label>
            <textarea
              id="p-summary"
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="hw-input"
            />
          </div>

          <div>
            <label htmlFor="p-desc" className="hw-label">
              Full README / Documentation (Markdown supported)
            </label>
            <textarea
              id="p-desc"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="## Overview&#10;Paste or fetch README markdown..."
              className="hw-input font-mono text-xs"
            />
          </div>

          <div>
            <label htmlFor="p-arch" className="hw-label">
              Architecture Notes (Shown on project detail tab)
            </label>
            <textarea
              id="p-arch"
              rows={3}
              value={architectureNotes}
              onChange={(e) => setArchitectureNotes(e.target.value)}
              placeholder="Explain how frontend, APIs, database, and caching fit together..."
              className="hw-input"
            />
          </div>

          <div>
            <label htmlFor="p-mermaid" className="hw-label">
              Mermaid Diagram (Interactive pan / zoom / fullscreen)
            </label>
            <textarea
              id="p-mermaid"
              rows={5}
              value={mermaidDiagram}
              onChange={(e) => setMermaidDiagram(e.target.value)}
              placeholder={`flowchart LR\n  User["Visitor"] --> App["Next.js"]\n  App --> DB[("Postgres")]`}
              className="hw-input font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-tech" className="hw-label">
                Tech Stack (comma-separated)
              </label>
              <input
                id="p-tech"
                value={techStackText}
                onChange={(e) => setTechStackText(e.target.value)}
                placeholder="Next.js, TypeScript, Postgres"
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="p-live" className="hw-label">
                Live Demo URL (Optional)
              </label>
              <input
                id="p-live"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
                className="hw-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="p-thumb" className="hw-label">
                Thumbnail URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  id="p-thumb"
                  disabled={uploading}
                  value={thumbUrl.startsWith("data:") ? "" : thumbUrl}
                  onChange={(e) => {
                    setPreviewFailed(false);
                    setThumbUrl(e.target.value);
                  }}
                  placeholder="Image URL or public Google Drive link"
                  className="hw-input"
                />
                <label className="hw-btn hw-btn-surface shrink-0 cursor-pointer px-3">
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={uploading}
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="mt-2 text-xs">PNG, JPG, WebP or GIF up to 2 MB. For Drive, allow anyone with the link to view.</p>
              {preview && (
                <div className="mt-2 flex items-center gap-3">
                  {previewFailed ? (
                    <span role="alert">Cannot load image. Check the link and sharing settings.</span>
                  ) : /^(https?:\/\/|\/(?![\/\\])|data:image\/)/i.test(preview) && (
                    <Image src={preview} alt="Thumbnail preview" width={160} height={90}
                      unoptimized onError={() => setPreviewFailed(true)}
                      className="h-24 w-40 object-cover" />
                  )}
                  <button type="button" disabled={uploading} onClick={() => setThumbUrl("")}
                    className="hw-btn hw-btn-surface px-3">Remove</button>
                </div>
              )}
            </div>
            <div>
              <label htmlFor="p-sort" className="hw-label">
                Sort Order
              </label>
              <input
                id="p-sort"
                name="sortOrder"
                type="number"
                defaultValue={editing?.sortOrder ?? projects.length + 1}
                className="hw-input"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink)]">
              <input
                type="checkbox"
                name="published"
                defaultChecked={editing ? editing.published : true}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <span>Published</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink)]">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={editing?.featured ?? false}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <span>Featured</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isPending || uploading}
            className="hw-btn hw-btn-primary px-5 py-2"
          >
            {isPending ? "Saving..." : "Save Project"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="hw-well p-6 text-center font-mono text-xs text-[var(--ink-muted)]">
            No projects yet. The Projects tab is currently hidden on the frontend.
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="hw-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border-2 border-[var(--border)] bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent-ink)]">
                    {project.contributor}
                  </span>
                  <h3 className="font-bold text-[var(--ink)]">{project.title}</h3>
                  <span
                    className="font-mono text-[10px] font-bold uppercase"
                    style={{
                      color: project.published
                        ? "var(--status-open)"
                        : "var(--status-limited)",
                    }}
                  >
                    {project.published ? "LIVE" : "DRAFT"}
                  </span>
                  {project.mermaidDiagram && (
                    <span className="hw-well px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[var(--ink-muted)]">
                      MERMAID
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 font-mono text-xs text-[var(--ink-muted)]">
                  {project.summary}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/projects/${project.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Open ${project.title}`}
                  title="Open project detail page"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(project)}
                  className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                >
                  {project.published ? (
                    <>
                      <EyeOff className="h-3 w-3" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => openEdit(project)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Edit ${project.title}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(project.id)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Delete ${project.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--status-booked)]" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
