import { NextResponse } from "next/server";
import { portfolioStore } from "@/lib/store";
import { revalidatePortfolio } from "@/lib/portfolio";
import { contactMessageSchema } from "@/lib/validators";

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

    // Honeypot bot check — silently accept without storing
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

    return NextResponse.json({ ok: true, message: "Message received! We'll reply soon." });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit message right now." },
      { status: 500 }
    );
  }
}
