import { NextResponse } from "next/server";
import { portfolioStore } from "@/lib/store";
import { revalidatePortfolio } from "@/lib/portfolio";
import { contactMessageSchema } from "@/lib/validators";
import { sendGmailNotification } from "@/lib/mailer";

async function sendResendEmail(params: {
  to: string;
  senderName: string;
  senderEmail: string;
  budgetRange: string;
  brief: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !params.to) return false;
  try {
    const from = process.env.CONTACT_FROM_EMAIL || "DUO LABS <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        reply_to: params.senderEmail,
        subject: `New Portfolio Inquiry from ${params.senderName}${params.budgetRange ? ` (${params.budgetRange})` : ""}`,
        text: [
          `Name: ${params.senderName}`,
          `Email: ${params.senderEmail}`,
          params.budgetRange ? `Scope / Budget: ${params.budgetRange}` : "",
          "",
          "Project Brief:",
          params.brief,
        ]
          .filter(Boolean)
          .join("\n"),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sendMobileWebhook(params: {
  webhookUrl: string;
  senderName: string;
  senderEmail: string;
  budgetRange: string;
  brief: string;
}): Promise<boolean> {
  if (!params.webhookUrl) return false;
  try {
    const text = `New inquiry from ${params.senderName} (${params.senderEmail})${params.budgetRange ? ` · ${params.budgetRange}` : ""}\n\n${params.brief}`;
    const isNtfy = params.webhookUrl.includes("ntfy.sh");
    const res = await fetch(params.webhookUrl, {
      method: "POST",
      headers: isNtfy
        ? {
            "Content-Type": "text/plain",
            Title: `DUO // LABS Inquiry: ${params.senderName}`,
            Priority: "high",
          }
        : { "Content-Type": "application/json" },
      body: isNtfy
        ? text
        : JSON.stringify({
            content: text,
            text,
            inquiry: params,
          }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    await portfolioStore.addMessage({
      senderName: parsed.data.senderName,
      senderEmail: parsed.data.senderEmail,
      budgetRange: parsed.data.budgetRange,
      brief: parsed.data.brief,
    });
    revalidatePortfolio();

    const data = await portfolioStore.getAll();
    const adminMessagesUrl = new URL("/admin/messages", request.url).toString();
    const recipientEmail =
      data.settings.contactEmail.trim() || (process.env.CONTACT_TO_EMAIL ?? "").trim();
    const webhookUrl =
      data.settings.notificationWebhookUrl.trim() ||
      (process.env.CONTACT_WEBHOOK_URL ?? "").trim();

    const [gmailResult, emailSent, webhookSent] = await Promise.all([
      sendGmailNotification({
        settings: data.settings,
        senderName: parsed.data.senderName,
        senderEmail: parsed.data.senderEmail,
        budgetRange: parsed.data.budgetRange,
        brief: parsed.data.brief,
        adminMessagesUrl,
      }),
      sendResendEmail({
        to: recipientEmail,
        senderName: parsed.data.senderName,
        senderEmail: parsed.data.senderEmail,
        budgetRange: parsed.data.budgetRange,
        brief: parsed.data.brief,
      }),
      sendMobileWebhook({
        webhookUrl,
        senderName: parsed.data.senderName,
        senderEmail: parsed.data.senderEmail,
        budgetRange: parsed.data.budgetRange,
        brief: parsed.data.brief,
      }),
    ]);

    const channels = ["GM Console inbox"];
    if (gmailResult.sent) {
      channels.push(
        `${gmailResult.recipientCount} Gmail ${gmailResult.recipientCount === 1 ? "alert" : "alerts"}`
      );
    }
    if (emailSent) channels.push("email");
    if (webhookSent) channels.push("mobile alert");

    return NextResponse.json({
      ok: true,
      message: `Message delivered to ${channels.join(" + ")}. We'll reply soon!`,
      delivered: {
        inbox: true,
        gmail: gmailResult.sent,
        recipientCount: gmailResult.recipientCount,
        email: emailSent || gmailResult.sent,
        webhook: webhookSent,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit message right now." },
      { status: 500 }
    );
  }
}
