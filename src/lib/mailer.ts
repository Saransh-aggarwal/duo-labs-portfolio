import nodemailer from "nodemailer";
import { decryptSecret, hasCustomEncryptionKey } from "./crypto";
import type { GmailConfigSummary, StudioSettings } from "./types";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveGmailCredentials(settings: StudioSettings): {
  user: string;
  pass: string;
  source: "admin" | "env" | "none";
} {
  if (settings.gmailUser && settings.gmailAppPasswordEnc) {
    const decrypted = decryptSecret(settings.gmailAppPasswordEnc);
    if (decrypted) {
      return { user: settings.gmailUser.trim(), pass: decrypted, source: "admin" };
    }
  }
  const envUser = (process.env.GMAIL_USER ?? "").trim();
  const envPass = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  if (envUser && envPass) {
    return { user: envUser, pass: envPass, source: "env" };
  }
  return { user: "", pass: "", source: "none" };
}

export function resolveNotificationRecipients(
  settings: StudioSettings,
  fallbackUser: string
): string[] {
  const fromSettings = Array.isArray(settings.notificationEmails)
    ? settings.notificationEmails
    : [];
  const fromEnv = (process.env.GMAIL_RECIPIENTS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  const unique = new Set<string>();
  for (const email of [...fromSettings, ...fromEnv]) {
    const clean = email.trim().toLowerCase();
    if (clean && clean.includes("@")) {
      unique.add(clean);
    }
  }

  if (unique.size === 0) {
    const fallback = (settings.contactEmail || fallbackUser || "").trim().toLowerCase();
    if (fallback && fallback.includes("@")) {
      unique.add(fallback);
    }
  }

  return Array.from(unique);
}

export function getGmailConfigSummary(settings: StudioSettings): GmailConfigSummary {
  const creds = resolveGmailCredentials(settings);
  return {
    gmailUser: creds.user,
    connected: creds.source !== "none",
    source: creds.source,
    notificationEmails: Array.isArray(settings.notificationEmails)
      ? settings.notificationEmails
      : [],
    hasCustomKey: hasCustomEncryptionKey(),
  };
}

function createTransport(user: string, pass: string) {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

export async function sendGmailNotification(params: {
  settings: StudioSettings;
  senderName: string;
  senderEmail: string;
  budgetRange: string;
  brief: string;
  adminMessagesUrl: string;
}): Promise<{ sent: boolean; recipientCount: number; error?: string }> {
  const creds = resolveGmailCredentials(params.settings);
  if (creds.source === "none") {
    return { sent: false, recipientCount: 0 };
  }

  const recipients = resolveNotificationRecipients(params.settings, creds.user);
  if (recipients.length === 0) {
    return { sent: false, recipientCount: 0, error: "No recipient emails configured." };
  }

  const subject = `[${params.settings.studioName}] New message from ${params.senderName}${params.budgetRange ? ` (${params.budgetRange})` : ""}`;
  const textBody = [
    `New portfolio inquiry received on ${params.settings.studioName}`,
    "",
    `From: ${params.senderName} <${params.senderEmail}>`,
    params.budgetRange ? `Budget / Scope: ${params.budgetRange}` : "",
    "",
    "Message:",
    params.brief,
    "",
    `View & manage in Admin Panel: ${params.adminMessagesUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; border: 2px solid #161922; background: #ffffff; color: #161922;">
      <div style="background: #161922; color: #f5f3ee; padding: 14px 20px; font-weight: 700; letter-spacing: 0.04em;">
        ${escapeHtml(params.settings.studioName)} — NEW INQUIRY
      </div>
      <div style="padding: 20px;">
        <p style="margin: 0 0 8px 0;"><strong>From:</strong> ${escapeHtml(params.senderName)} (&lt;${escapeHtml(params.senderEmail)}&gt;)</p>
        ${params.budgetRange ? `<p style="margin: 0 0 12px 0;"><strong>Scope / Budget:</strong> ${escapeHtml(params.budgetRange)}</p>` : ""}
        <div style="background: #f5f3ee; border: 1.5px solid #c9c3b6; padding: 14px; margin: 14px 0; white-space: pre-wrap; line-height: 1.5;">${escapeHtml(params.brief)}</div>
        <p style="margin: 18px 0 0 0;">
          <a href="${escapeHtml(params.adminMessagesUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 700; padding: 10px 18px; border: 2px solid #161922;">
            Open in Admin Panel →
          </a>
        </p>
        <p style="margin: 16px 0 0 0; font-size: 12px; color: #4b5263;">
          Reply directly to this email to respond to ${escapeHtml(params.senderName)}.
        </p>
      </div>
    </div>
  `;

  try {
    const transporter = createTransport(creds.user, creds.pass);
    await transporter.sendMail({
      from: `"${params.settings.studioName}" <${creds.user}>`,
      to: recipients.join(", "),
      replyTo: params.senderEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, recipientCount: recipients.length };
  } catch (err) {
    return {
      sent: false,
      recipientCount: 0,
      error: err instanceof Error ? err.message : "Gmail SMTP send failed.",
    };
  }
}

export async function sendGmailTestEmail(params: {
  settings: StudioSettings;
  adminMessagesUrl: string;
}): Promise<{ ok: boolean; recipientCount: number; error?: string }> {
  const creds = resolveGmailCredentials(params.settings);
  if (creds.source === "none") {
    return { ok: false, recipientCount: 0, error: "Connect a Gmail account first." };
  }

  const recipients = resolveNotificationRecipients(params.settings, creds.user);
  if (recipients.length === 0) {
    return { ok: false, recipientCount: 0, error: "Add at least one recipient Gmail." };
  }

  try {
    const transporter = createTransport(creds.user, creds.pass);
    await transporter.sendMail({
      from: `"${params.settings.studioName}" <${creds.user}>`,
      to: recipients.join(", "),
      subject: `[${params.settings.studioName}] Gmail notifications connected ✓`,
      text: `Your Gmail notification connection is working.\n\nRecipients: ${recipients.join(", ")}\nAdmin Inbox: ${params.adminMessagesUrl}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; border: 2px solid #161922; padding: 20px; background: #ffffff; color: #161922;">
          <h2 style="margin: 0 0 10px 0;">${escapeHtml(params.settings.studioName)} — Connected ✓</h2>
          <p style="margin: 0 0 10px 0; color: #4b5263;">Gmail notifications are live. Every contact form submission will alert all connected addresses below:</p>
          <p style="margin: 0 0 16px 0; font-family: monospace; font-size: 13px; background: #f5f3ee; padding: 10px;">${escapeHtml(recipients.join(", "))}</p>
          <a href="${escapeHtml(params.adminMessagesUrl)}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 700; padding: 9px 16px; border: 2px solid #161922;">Open Admin Inbox →</a>
        </div>
      `,
    });
    return { ok: true, recipientCount: recipients.length };
  } catch (err) {
    return {
      ok: false,
      recipientCount: 0,
      error: err instanceof Error ? err.message : "Gmail SMTP verification failed.",
    };
  }
}
