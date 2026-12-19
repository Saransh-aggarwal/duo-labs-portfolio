"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { StudioSettings } from "@/lib/types";
import { saveStudioSettingsAction } from "@/app/admin/actions";

export function StudioManager({ settings }: { settings: StudioSettings }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setMessage(null);
    startTransition(async () => {
      const res = await saveStudioSettingsAction(formData);
      if (res.error) {
        setMessage({ type: "err", text: res.error });
      } else {
        setMessage({ type: "ok", text: "Studio settings saved and synced." });
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="hw-card space-y-5 p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="studioName" className="hw-label">
            Studio Name *
          </label>
          <input
            id="studioName"
            name="studioName"
            defaultValue={settings.studioName}
            required
            className="hw-input"
          />
        </div>
        <div>
          <label htmlFor="location" className="hw-label">
            Location
          </label>
          <input
            id="location"
            name="location"
            defaultValue={settings.location}
            className="hw-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="tagline" className="hw-label">
          Hero Headline *
        </label>
        <input
          id="tagline"
          name="tagline"
          defaultValue={settings.tagline}
          required
          className="hw-input"
        />
      </div>

      <div>
        <label htmlFor="heroSubtitle" className="hw-label">
          Hero Subtitle *
        </label>
        <textarea
          id="heroSubtitle"
          name="heroSubtitle"
          rows={3}
          defaultValue={settings.heroSubtitle}
          required
          className="hw-input"
        />
      </div>

      <div>
        <label htmlFor="studioNote" className="hw-label">
          Studio Status Note (Optional — hides if blank)
        </label>
        <textarea
          id="studioNote"
          name="studioNote"
          rows={2}
          defaultValue={settings.studioNote}
          className="hw-input"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="availabilityStatus" className="hw-label">
            Availability Status
          </label>
          <select
            id="availabilityStatus"
            name="availabilityStatus"
            defaultValue={settings.availabilityStatus}
            className="hw-input"
          >
            <option value="open">Open</option>
            <option value="limited">Limited</option>
            <option value="booked">Booked</option>
          </select>
        </div>
        <div>
          <label htmlFor="availabilityLabel" className="hw-label">
            Availability Label
          </label>
          <input
            id="availabilityLabel"
            name="availabilityLabel"
            defaultValue={settings.availabilityLabel}
            className="hw-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t-2 border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contactEmail" className="hw-label">
            Contact Email
          </label>
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            defaultValue={settings.contactEmail}
            placeholder="Leave empty to hide"
            className="hw-input"
          />
        </div>
        <div>
          <label htmlFor="bookingUrl" className="hw-label">
            Booking URL (Calendly / Cal.com)
          </label>
          <input
            id="bookingUrl"
            name="bookingUrl"
            defaultValue={settings.bookingUrl}
            placeholder="https://cal.com/..."
            className="hw-input"
          />
        </div>
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink)]">
        <input
          type="checkbox"
          name="contactFormEnabled"
          defaultChecked={settings.contactFormEnabled}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        <span>Show public contact form</span>
      </label>

      {message && (
        <p
          className="border-2 px-3 py-2 font-mono text-xs font-bold"
          style={{
            borderColor:
              message.type === "ok" ? "var(--status-open)" : "var(--status-booked)",
            color: "var(--ink)",
          }}
        >
          {message.text}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="hw-btn hw-btn-primary px-6 py-2.5"
        >
          <Save className="h-4 w-4" />
          <span>{isPending ? "Saving..." : "Save Studio Settings"}</span>
        </button>
      </div>
    </form>
  );
}
