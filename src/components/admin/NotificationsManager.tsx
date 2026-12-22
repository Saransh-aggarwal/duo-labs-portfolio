"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Unplug,
} from "lucide-react";
import type { GmailConfigSummary } from "@/lib/types";
import {
  addNotificationEmailAction,
  disconnectGmailAction,
  removeNotificationEmailAction,
  saveGmailConnectionAction,
  sendTestGmailAction,
} from "@/app/admin/actions";

export function NotificationsManager({ summary }: { summary: GmailConfigSummary }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [gmailUser, setGmailUser] = useState(summary.gmailUser);
  const [appPassword, setAppPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [newRecipient, setNewRecipient] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSaveGmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setFeedback(null);
    startTransition(async () => {
      const res = await saveGmailConnectionAction(formData);
      if (res.error) {
        setFeedback({ type: "err", text: res.error });
      } else {
        setAppPassword("");
        setFeedback({
          type: "ok",
          text: "Gmail connected and App Password encrypted (AES-256-GCM).",
        });
        router.refresh();
      }
    });
  };

  const handleDisconnect = () => {
    setFeedback(null);
    startTransition(async () => {
      await disconnectGmailAction();
      setGmailUser("");
      setAppPassword("");
      setFeedback({ type: "ok", text: "Gmail account disconnected." });
      router.refresh();
    });
  };

  const handleSendTest = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await sendTestGmailAction(window.location.origin);
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: res.error || "Test email failed. Check your App Password.",
        });
      } else {
        setFeedback({
          type: "ok",
          text: `Test email sent to ${res.recipientCount} ${res.recipientCount === 1 ? "address" : "addresses"}!`,
        });
      }
    });
  };

  const handleAddRecipient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setFeedback(null);
    startTransition(async () => {
      const res = await addNotificationEmailAction(formData);
      if (res.error) {
        setFeedback({ type: "err", text: res.error });
      } else {
        setNewRecipient("");
        setFeedback({ type: "ok", text: "Notification Gmail added." });
        router.refresh();
      }
    });
  };

  const handleRemoveRecipient = (email: string) => {
    setFeedback(null);
    startTransition(async () => {
      await removeNotificationEmailAction(email);
      setFeedback({ type: "ok", text: `Removed ${email}.` });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className="border-2 px-4 py-3 font-mono text-xs font-bold text-[var(--ink)]"
          style={{
            borderColor:
              feedback.type === "ok" ? "var(--status-open)" : "var(--status-booked)",
            backgroundColor:
              feedback.type === "ok" ? "var(--status-bg)" : "transparent",
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* Card 1: Connect Sender Gmail */}
      <section className="hw-card space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="font-mono text-sm font-bold uppercase text-[var(--ink)]">
              Gmail Sender Account
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Used by the backend to send instant email alerts whenever someone
              submits your contact form.
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 border-2 px-2.5 py-1 font-mono text-[11px] font-bold uppercase"
            style={{
              borderColor: summary.connected
                ? "var(--status-open)"
                : "var(--status-limited)",
              backgroundColor: summary.connected
                ? "var(--status-bg)"
                : "var(--surface-recessed)",
              color: "var(--ink)",
            }}
          >
            <CheckCircle2
              className="h-3.5 w-3.5"
              style={{
                color: summary.connected
                  ? "var(--status-open)"
                  : "var(--status-limited)",
              }}
            />
            {summary.connected
              ? summary.source === "env"
                ? "CONNECTED (ENV)"
                : "CONNECTED"
              : "NOT CONNECTED"}
          </span>
        </div>

        <div className="hw-well flex items-start gap-2.5 p-3 font-mono text-[11px] text-[var(--ink-muted)]">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-open)]"
            aria-hidden="true"
          />
          <div>
            <strong className="text-[var(--ink)]">Encrypted at rest:</strong> Your
            App Password is encrypted with <code>AES-256-GCM</code> before saving
            and is never sent back to the browser.
            {!summary.hasCustomKey && (
              <span className="mt-1 block text-[var(--status-limited)]">
                Tip: Add <code>SESSION_SECRET</code> (or <code>ENCRYPTION_KEY</code>)
                in Vercel Environment Variables for a custom encryption key.
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveGmail} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gmail-user" className="hw-label">
                Gmail Address *
              </label>
              <input
                id="gmail-user"
                name="gmailUser"
                type="email"
                required
                value={gmailUser}
                onChange={(e) => setGmailUser(e.target.value)}
                placeholder="yourstudio@gmail.com"
                className="hw-input"
              />
            </div>

            <div>
              <label htmlFor="gmail-pass" className="hw-label">
                Google App Password{" "}
                {summary.source === "admin" ? "(leave blank to keep)" : "*"}
              </label>
              <div className="relative flex items-center">
                <input
                  id="gmail-pass"
                  name="gmailAppPassword"
                  type={showPass ? "text" : "password"}
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="abcd efgh ijkl mnop"
                  className="hw-input pr-10 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-2.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <p className="font-mono text-[11px] text-[var(--ink-muted)]">
            Need an App Password? Turn on 2-Step Verification on Google, then create
            one at{" "}
            <a
              href="https://myaccount.google.com/apppasswords"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[var(--primary)] underline"
            >
              myaccount.google.com/apppasswords
            </a>{" "}
            (takes 30 seconds).
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="hw-btn hw-btn-primary px-5 py-2.5"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isPending ? "Saving..." : "Save & Encrypt Gmail"}</span>
            </button>

            {summary.connected && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleSendTest}
                className="hw-btn hw-btn-accent px-4 py-2.5"
              >
                <Send className="h-4 w-4" />
                <span>Send Test Email</span>
              </button>
            )}

            {summary.source === "admin" && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleDisconnect}
                className="hw-btn hw-btn-surface px-4 py-2.5"
              >
                <Unplug className="h-4 w-4" />
                <span>Disconnect</span>
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Card 2: Multiple Notification Gmails */}
      <section className="hw-card space-y-5 p-6">
        <div className="border-b-2 border-[var(--border-subtle)] pb-4">
          <h2 className="font-mono text-sm font-bold uppercase text-[var(--ink)]">
            Notification Recipients ({summary.notificationEmails.length})
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Add as many Gmail addresses as you want — everyone listed below gets an
            instant email notification with a link to view the message in{" "}
            <strong>/admin/messages</strong>.
          </p>
        </div>

        <form onSubmit={handleAddRecipient} className="flex flex-col gap-2 sm:flex-row">
          <input
            name="email"
            type="email"
            required
            value={newRecipient}
            onChange={(e) => setNewRecipient(e.target.value)}
            placeholder="teammate@gmail.com"
            className="hw-input flex-1"
          />
          <button
            type="submit"
            disabled={isPending}
            className="hw-btn hw-btn-primary shrink-0 px-5 py-2.5"
          >
            <Plus className="h-4 w-4" />
            <span>Add Gmail</span>
          </button>
        </form>

        {summary.notificationEmails.length === 0 ? (
          <div className="hw-well p-4 font-mono text-xs text-[var(--ink-muted)]">
            No extra notification Gmails added yet. Alerts fall back to your connected
            Gmail address or Studio Contact Email.
          </div>
        ) : (
          <ul className="divide-y-2 divide-[var(--border-subtle)] border-2 border-[var(--border-subtle)]">
            {summary.notificationEmails.map((email) => (
              <li
                key={email}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <span className="inline-flex min-w-0 items-center gap-2 font-mono text-xs font-bold text-[var(--ink)]">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                  <span className="truncate">{email}</span>
                </span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleRemoveRecipient(email)}
                  aria-label={`Remove ${email}`}
                  className="hw-btn hw-btn-surface h-8 w-8 p-0"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--status-booked)]" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
