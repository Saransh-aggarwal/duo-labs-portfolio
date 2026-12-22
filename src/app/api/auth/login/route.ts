import { NextResponse } from "next/server";
import { setSessionCookie, signSession, verifyPasscode } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { passcode?: string };
    const passcode = typeof body?.passcode === "string" ? body.passcode : "";
    if (!passcode || !verifyPasscode(passcode)) {
      return NextResponse.json(
        { error: "Invalid studio passcode." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const token = await signSession("studio-admin", "passcode");
    await setSessionCookie(token);
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
