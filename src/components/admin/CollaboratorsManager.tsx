"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Collaborator } from "@/lib/types";
import {
  deleteCollaboratorAction,
  saveCollaboratorAction,
  toggleCollaboratorPublishedAction,
} from "@/app/admin/actions";

export function CollaboratorsManager({
  collaborators,
}: {
  collaborators: Collaborator[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Collaborator | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    setEditing(null);
    setShowForm(true);
    setFeedback("");
  };

  const openEdit = (ally: Collaborator) => {
    setEditing(ally);
    setShowForm(true);
    setFeedback("");
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveCollaboratorAction(formData);
      if (res.error) {
        setFeedback(res.error);
      } else {
        setShowForm(false);
        setEditing(null);
        setFeedback("Collaborator saved.");
        router.refresh();
      }
    });
  };

  const handleToggle = (ally: Collaborator) => {
    startTransition(async () => {
      await toggleCollaboratorPublishedAction(ally.id, !ally.published);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteCollaboratorAction(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Clients, partners, and collaborators. Optional quotes hide if empty.
        </p>
        <button type="button" onClick={openNew} className="hw-btn hw-btn-accent px-4 py-2">
          <Plus className="h-4 w-4" />
          <span>Add Ally</span>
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
              {editing ? `Edit ${editing.name}` : "New Collaborator"}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="c-name" className="hw-label">
                Name *
              </label>
              <input
                id="c-name"
                name="name"
                required
                defaultValue={editing?.name ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="c-role" className="hw-label">
                Role *
              </label>
              <input
                id="c-role"
                name="role"
                required
                defaultValue={editing?.role ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="c-company" className="hw-label">
                Company
              </label>
              <input
                id="c-company"
                name="company"
                defaultValue={editing?.company ?? ""}
                className="hw-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-quote" className="hw-label">
              Testimonial / Quote (Optional)
            </label>
            <textarea
              id="c-quote"
              name="quote"
              rows={2}
              defaultValue={editing?.quote ?? ""}
              className="hw-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-web" className="hw-label">
                Website URL (Optional)
              </label>
              <input
                id="c-web"
                name="websiteUrl"
                defaultValue={editing?.websiteUrl ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="c-sort" className="hw-label">
                Sort Order
              </label>
              <input
                id="c-sort"
                name="sortOrder"
                type="number"
                defaultValue={editing?.sortOrder ?? collaborators.length + 1}
                className="hw-input"
              />
            </div>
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
            {isPending ? "Saving..." : "Save Collaborator"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {collaborators.length === 0 ? (
          <div className="hw-well p-6 text-center font-mono text-xs text-[var(--ink-muted)]">
            No collaborators yet. The Allies tab is currently hidden on the frontend.
          </div>
        ) : (
          collaborators.map((ally) => (
            <div
              key={ally.id}
              className="hw-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-[var(--ink)]">{ally.name}</h3>
                  <span
                    className="font-mono text-[10px] font-bold uppercase"
                    style={{
                      color: ally.published
                        ? "var(--status-open)"
                        : "var(--status-limited)",
                    }}
                  >
                    {ally.published ? "LIVE" : "DRAFT"}
                  </span>
                </div>
                <p className="font-mono text-xs text-[var(--ink-muted)]">
                  {ally.role}
                  {ally.company ? ` · ${ally.company}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(ally)}
                  className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                >
                  {ally.published ? (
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
                  onClick={() => openEdit(ally)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Edit ${ally.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(ally.id)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Delete ${ally.name}`}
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
