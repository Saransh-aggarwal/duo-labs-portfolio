"use client";

import { useState } from "react";
import { Calendar, Check, Copy, Mail, MessageCircle, Phone, Send } from "lucide-react";
import type { StudioSettings } from "@/lib/types";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export function ContactSection({ settings }: { settings: StudioSettings }) {
  const hasAnyContact = Boolean(
    settings.contactEmail ||
      settings.contactPhone ||
      settings.bookingUrl ||
      settings.contactFormEnabled
  );
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [brief, setBrief] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");
  const [lastSubmitted, setLastSubmitted] = useState<{
    name: string;
    email: string;
    budget: string;
    brief: string;
  } | null>(null);
  const [directDelivered, setDirectDelivered] = useState(false);

  if (!hasAnyContact) return null;

  const phoneDigits = (settings.contactPhone || "").replace(/[^\d]/g, "");

  const copyEmail = async () => {
    if (!settings.contactEmail) return;
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedBrief = brief.trim();

    if (trimmedName.length < 2) {
      setStatus("error");
      setFeedback("Please enter your name (at least 2 characters).");
      return;
    }

    if (trimmedBrief.length < 10) {
      setStatus("error");
      setFeedback(
        `Please share at least a short project brief (minimum 10 characters — ${trimmedBrief.length}/10).`
      );
      return;
    }

    setStatus("submitting");
    setFeedback("");
    setDirectDelivered(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: trimmedName,
          senderEmail: trimmedEmail,
          budgetRange: budgetRange.trim(),
          brief: trimmedBrief,
          website,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        delivered?: { email?: boolean; webhook?: boolean };
      };
      if (!res.ok) {
        setStatus("error");
        setFeedback(json.error || "Could not send message.");
        return;
      }
      setStatus("success");
      setFeedback(json.message || "Message delivered. We will reply soon!");
      setDirectDelivered(Boolean(json.delivered?.email || json.delivered?.webhook));
      setLastSubmitted({
        name: senderName,
        email: senderEmail,
        budget: budgetRange,
        brief,
      });
      setSenderName("");
      setSenderEmail("");
      setBudgetRange("");
      setBrief("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  const whatsappFollowupUrl =
    phoneDigits && lastSubmitted
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
          `Hi! I'm ${lastSubmitted.name} (${lastSubmitted.email})${lastSubmitted.budget ? ` — ${lastSubmitted.budget}` : ""}.\n\n${lastSubmitted.brief}`
        )}`
      : "";

  const mailtoFollowupUrl =
    settings.contactEmail && lastSubmitted
      ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(
          `Project Inquiry from ${lastSubmitted.name}`
        )}&body=${encodeURIComponent(
          `From: ${lastSubmitted.name} (${lastSubmitted.email})\n${lastSubmitted.budget ? `Budget: ${lastSubmitted.budget}\n` : ""}\n${lastSubmitted.brief}`
        )}`
      : "";

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <ScrollReveal>
        <div className="mb-8 border-b-2 border-[var(--border)] pb-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
            START A CONVERSATION
          </p>
          <h2 className="font-display-retro mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Let’s Build Together
          </h2>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="hw-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h3 className="text-xl font-bold text-[var(--ink)]">
              Have a project or role in mind?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Tell us what you’re shipping, your timeline, and how we can help.
              Inquiries go to our GM Console inbox and (when configured) straight
              to our email & mobile alerts.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {settings.contactEmail && (
              <div className="hw-well flex items-center justify-between gap-2 p-3">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex min-w-0 items-center gap-2 truncate font-mono text-xs font-bold text-[var(--ink)] hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span className="truncate">{settings.contactEmail}</span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="hw-btn hw-btn-surface h-8 shrink-0 px-2.5 text-[11px]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--status-open)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {phoneDigits && (
              <a
                href={`https://wa.me/${phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hw-btn hw-btn-surface w-full py-2.5"
              >
                <MessageCircle className="h-4 w-4 text-[var(--status-open)]" aria-hidden="true" />
                <span>WhatsApp · {settings.contactPhone}</span>
              </a>
            )}

            {phoneDigits && (
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                className="inline-flex w-full items-center justify-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call {settings.contactPhone}</span>
              </a>
            )}

            {settings.bookingUrl && (
              <a
                href={settings.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hw-btn hw-btn-accent w-full py-2.5"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book a Discovery Call</span>
              </a>
            )}
          </div>
        </div>

        {settings.contactFormEnabled && (
          <form
            id="contact-form"
            onSubmit={handleSubmit}
            className="hw-card space-y-4 p-6 lg:col-span-7"
          >
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="hw-label">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Doe"
                  className="hw-input"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="hw-label">
                  Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={120}
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="hw-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-budget" className="hw-label">
                Estimated Scope / Budget (Optional)
              </label>
              <input
                id="contact-budget"
                maxLength={60}
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                placeholder="e.g. $2k–$5k · 3-week MVP · Full-time role"
                className="hw-input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="contact-brief" className="hw-label mb-0">
                  Project Brief *
                </label>
                <span
                  className="tabular font-mono text-[10px] font-bold uppercase"
                  style={{
                    color:
                      brief.trim().length >= 10
                        ? "var(--status-open)"
                        : "var(--ink-muted)",
                  }}
                >
                  {brief.trim().length >= 10
                    ? `${brief.trim().length} / 2000`
                    : `${brief.trim().length} / 10 min`}
                </span>
              </div>
              <textarea
                id="contact-brief"
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Share a quick overview of what you'd like to build (at least 10 characters)..."
                className="hw-input resize-y"
              />
            </div>

            {feedback && (
              <div
                id="contact-feedback"
                role="status"
                className="space-y-2 border-2 px-3.5 py-2.5 font-mono text-xs font-bold"
                style={{
                  borderColor:
                    status === "success" ? "var(--status-open)" : "var(--status-booked)",
                  backgroundColor:
                    status === "success" ? "var(--status-bg)" : "transparent",
                  color: "var(--ink)",
                }}
              >
                <p>{feedback}</p>
                {status === "success" && !directDelivered && (whatsappFollowupUrl || mailtoFollowupUrl) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {whatsappFollowupUrl && (
                      <a
                        href={whatsappFollowupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Also ping on WhatsApp</span>
                      </a>
                    )}
                    {mailtoFollowupUrl && (
                      <a
                        href={mailtoFollowupUrl}
                        className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
                      >
                        <Mail className="h-3 w-3" />
                        <span>Send via Email App</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              id="contact-submit"
              type="submit"
              disabled={status === "submitting"}
              className="hw-btn hw-btn-primary px-6 py-3"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{status === "submitting" ? "Sending..." : "Send Brief"}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
