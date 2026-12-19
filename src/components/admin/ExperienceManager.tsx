"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Experience } from "@/lib/types";
import {
  deleteExperienceAction,
  saveExperienceAction,
  toggleExperiencePublishedAction,
} from "@/app/admin/actions";

export function ExperienceManager({ experiences }: { experiences: Experience[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Experience | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    setEditing(null);
    setShowForm(true);
    setFeedback("");
  };

  const openEdit = (exp: Experience) => {
    setEditing(exp);
    setShowForm(true);
    setFeedback("");
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveExperienceAction(formData);
      if (res.error) {
        setFeedback(res.error);
      } else {
        setShowForm(false);
        setEditing(null);
        setFeedback("Experience entry saved.");
        router.refresh();
      }
    });
  };

  const handleToggle = (exp: Experience) => {
    startTransition(async () => {
      await toggleExperiencePublishedAction(exp.id, !exp.published);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteExperienceAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Unpublishing all entries hides the Experience tab & section completely.
        </p>
        <button type="button" onClick={openNew} className="hw-btn hw-btn-accent px-4 py-2">
          <Plus className="h-4 w-4" />
          <span>Add Experience</span>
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
              {editing ? "Edit Experience" : "New Experience"}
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
              <label htmlFor="e-role" className="hw-label">
                Role / Title *
              </label>
              <input
                id="e-role"
                name="role"
                required
                defaultValue={editing?.role ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="e-org" className="hw-label">
                Organization / Client *
              </label>
              <input
                id="e-org"
                name="organization"
                required
                defaultValue={editing?.organization ?? ""}
                className="hw-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="e-period" className="hw-label">
                Period *
              </label>
              <input
                id="e-period"
                name="period"
                required
                defaultValue={editing?.period ?? ""}
                placeholder="2025 — Present"
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="e-contrib" className="hw-label">
                Attribution
              </label>
              <select
                id="e-contrib"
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
            <div>
              <label htmlFor="e-sort" className="hw-label">
                Sort Order
              </label>
              <input
                id="e-sort"
                name="sortOrder"
                type="number"
                defaultValue={editing?.sortOrder ?? experiences.length + 1}
                className="hw-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="e-desc" className="hw-label">
              Description
            </label>
            <textarea
              id="e-desc"
              name="description"
              rows={3}
              defaultValue={editing?.description ?? ""}
              className="hw-input"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink)]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={editing ? editing.published : true}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            <span>Published on public site</span>
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="hw-btn hw-btn-primary px-5 py-2"
          >
            {isPending ? "Saving..." : "Save Experience"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {experiences.length === 0 ? (
          <div className="hw-well p-6 text-center font-mono text-xs text-[var(--ink-muted)]">
            No experience entries. The Experience tab is hidden on the frontend.
          </div>
        ) : (
          experiences.map((exp) => (
            <div
              key={exp.id}
              data-experience-id={exp.id}
              className="hw-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="hw-well px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink)]">
                    {exp.period}
                  </span>
                  <h3 className="font-bold text-[var(--ink)]">{exp.role}</h3>
                  <span
                    className="font-mono text-[10px] font-bold uppercase"
                    style={{
                      color: exp.published
                        ? "var(--status-open)"
                        : "var(--status-limited)",
                    }}
                  >
                    {exp.published ? "LIVE" : "DRAFT"}
                  </span>
                </div>
                <p className="font-mono text-xs text-[var(--ink-muted)]">
                  {exp.organization} · {exp.contributor}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  data-toggle-exp={exp.id}
                  onClick={() => handleToggle(exp)}
                  className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                >
                  {exp.published ? (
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
                  onClick={() => openEdit(exp)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Edit ${exp.role}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(exp.id)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Delete ${exp.role}`}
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
