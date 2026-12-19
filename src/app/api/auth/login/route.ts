import { NextResponse } from "next/server";
import { setSessionCookie, signSession, verifyPasscode } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { passcode?: string };
    const passcode = (body.passcode ?? "").trim();
    if (!passcode || !verifyPasscode(passcode)) {
      return NextResponse.json(
        { error: "Invalid studio passcode." },
        { status: 401 }
      );
    }

    const token = await signSession("studio-admin", "passcode");
    await setSessionCookie(token);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
