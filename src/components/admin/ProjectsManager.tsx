"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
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
  const [thumbUrl, setThumbUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    setEditing(null);
    setThumbUrl("");
    setShowForm(true);
    setFeedback("");
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setThumbUrl(project.thumbnailUrl);
    setShowForm(true);
    setFeedback("");
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
    const formData = new FormData(e.currentTarget);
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
          Optional Live Demo and Source URLs hide automatically when left blank.
        </p>
        <button type="button" onClick={openNew} className="hw-btn hw-btn-accent px-4 py-2">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-title" className="hw-label">
                Project Title *
              </label>
              <input
                id="p-title"
                name="title"
                required
                defaultValue={editing?.title ?? ""}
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
                  name="category"
                  defaultValue={editing?.category ?? "Web App"}
                  className="hw-input"
                />
              </div>
              <div>
                <label htmlFor="p-contrib" className="hw-label">
                  Attribution
                </label>
                <select
                  id="p-contrib"
                  name="contributor"
                  defaultValue={editing?.contributor ?? "CO-OP"}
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
              name="summary"
              required
              rows={2}
              defaultValue={editing?.summary ?? ""}
              className="hw-input"
            />
          </div>

          <div>
            <label htmlFor="p-desc" className="hw-label">
              Full Case Study Description (Modal)
            </label>
            <textarea
              id="p-desc"
              name="description"
              rows={3}
              defaultValue={editing?.description ?? ""}
              className="hw-input"
            />
          </div>

          <div>
            <label htmlFor="p-tech" className="hw-label">
              Tech Stack (comma-separated)
            </label>
            <input
              id="p-tech"
              name="techStackText"
              defaultValue={editing?.techStack.join(", ") ?? ""}
              placeholder="Next.js, TypeScript, Postgres"
              className="hw-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-live" className="hw-label">
                Live Demo URL (Optional)
              </label>
              <input
                id="p-live"
                name="liveUrl"
                defaultValue={editing?.liveUrl ?? ""}
                placeholder="https://..."
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="p-repo" className="hw-label">
                Source Repo URL (Optional)
              </label>
              <input
                id="p-repo"
                name="repoUrl"
                defaultValue={editing?.repoUrl ?? ""}
                placeholder="Leave blank to hide Source button"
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
                  value={thumbUrl}
                  onChange={(e) => setThumbUrl(e.target.value)}
                  placeholder="/images/... or https://..."
                  className="hw-input"
                />
                <label className="hw-btn hw-btn-surface shrink-0 cursor-pointer px-3">
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
              </div>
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
            disabled={isPending}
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
                </div>
                <p className="mt-1 line-clamp-1 font-mono text-xs text-[var(--ink-muted)]">
                  {project.summary}
                </p>
              </div>
              <div className="flex items-center gap-2">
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
