"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Member } from "@/lib/types";
import {
  deleteMemberAction,
  saveMemberAction,
  toggleMemberPublishedAction,
} from "@/app/admin/actions";

export function TeamManager({ members }: { members: Member[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Member | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    setEditing(null);
    setShowForm(true);
    setFeedback("");
  };

  const openEdit = (member: Member) => {
    setEditing(member);
    setShowForm(true);
    setFeedback("");
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveMemberAction(formData);
      if (res.error) {
        setFeedback(res.error);
      } else {
        setShowForm(false);
        setEditing(null);
        setFeedback("Team member saved.");
        router.refresh();
      }
    });
  };

  const handleToggle = (member: Member) => {
    startTransition(async () => {
      await toggleMemberPublishedAction(member.id, !member.published);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteMemberAction(id);
      router.refresh();
    });
  };

  const skillsText = editing
    ? editing.skills.map((s) => `${s.name}:${s.level}`).join("\n")
    : "Next.js:90\nTypeScript:88";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Flexible layout: 0 published hides Team tab · 1 = Solo · 2 = Duo · 3+ = Grid
        </p>
        <button type="button" onClick={openNew} className="hw-btn hw-btn-accent px-4 py-2">
          <Plus className="h-4 w-4" />
          <span>Add Member</span>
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
              {editing ? `Edit ${editing.name}` : "New Team Member"}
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
              <label htmlFor="m-slot" className="hw-label">
                Slot Label
              </label>
              <input
                id="m-slot"
                name="slotLabel"
                defaultValue={editing?.slotLabel ?? `P${members.length + 1}`}
                className="hw-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="m-name" className="hw-label">
                Name *
              </label>
              <input
                id="m-name"
                name="name"
                required
                defaultValue={editing?.name ?? ""}
                className="hw-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="m-role" className="hw-label">
                Role *
              </label>
              <input
                id="m-role"
                name="role"
                required
                defaultValue={editing?.role ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="m-specialty" className="hw-label">
                Specialty
              </label>
              <input
                id="m-specialty"
                name="specialty"
                defaultValue={editing?.specialty ?? ""}
                className="hw-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="m-bio" className="hw-label">
              Short Bio
            </label>
            <textarea
              id="m-bio"
              name="bio"
              rows={2}
              defaultValue={editing?.bio ?? ""}
              className="hw-input"
            />
          </div>

          <div>
            <label htmlFor="m-skills" className="hw-label">
              Skills (One per line: Name:Level)
            </label>
            <textarea
              id="m-skills"
              name="skillsText"
              rows={4}
              defaultValue={skillsText}
              className="hw-input font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="m-email" className="hw-label">
                Email (Optional)
              </label>
              <input
                id="m-email"
                name="email"
                type="email"
                defaultValue={editing?.email ?? ""}
                placeholder="name@domain.com"
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="m-phone" className="hw-label">
                Phone / WhatsApp (Optional)
              </label>
              <input
                id="m-phone"
                name="phone"
                type="tel"
                defaultValue={editing?.phone ?? ""}
                placeholder="+91 98765 43210"
                className="hw-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="m-gh" className="hw-label">
                GitHub URL
              </label>
              <input
                id="m-gh"
                name="githubUrl"
                defaultValue={editing?.githubUrl ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="m-li" className="hw-label">
                LinkedIn URL
              </label>
              <input
                id="m-li"
                name="linkedinUrl"
                defaultValue={editing?.linkedinUrl ?? ""}
                className="hw-input"
              />
            </div>
            <div>
              <label htmlFor="m-sort" className="hw-label">
                Sort Order
              </label>
              <input
                id="m-sort"
                name="sortOrder"
                type="number"
                defaultValue={editing?.sortOrder ?? members.length + 1}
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

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="hw-btn hw-btn-primary px-5 py-2"
            >
              {isPending ? "Saving..." : "Save Member"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {members.length === 0 ? (
          <div className="hw-well p-6 text-center font-mono text-xs text-[var(--ink-muted)]">
            No team members yet. The Team section is currently hidden on the frontend.
          </div>
        ) : (
          members.map((member) => (
            <div
              key={member.id}
              className="hw-card flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="border-2 border-[var(--border)] bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent-ink)]">
                    {member.slotLabel}
                  </span>
                  <h3 className="font-bold text-[var(--ink)]">{member.name}</h3>
                  <span
                    className="font-mono text-[10px] font-bold uppercase"
                    style={{
                      color: member.published
                        ? "var(--status-open)"
                        : "var(--status-limited)",
                    }}
                  >
                    {member.published ? "LIVE" : "DRAFT"}
                  </span>
                </div>
                <p className="font-mono text-xs text-[var(--ink-muted)]">
                  {member.role}
                  {member.email ? ` · ${member.email}` : ""}
                  {member.phone ? ` · ${member.phone}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(member)}
                  className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                >
                  {member.published ? (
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
                  onClick={() => openEdit(member)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Edit ${member.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(member.id)}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                  aria-label={`Delete ${member.name}`}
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
