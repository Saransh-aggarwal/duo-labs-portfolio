import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isGitHubOAuthConfigured } from "@/lib/auth";

export async function GET(request: Request) {
  if (!isGitHubOAuthConfigured()) {
    return NextResponse.redirect(new URL("/admin/login?error=github_unconfigured", request.url));
  }

  const state = crypto.randomBytes(16).toString("hex");
  const jar = await cookies();
  jar.set("duo_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  const redirectUri = new URL("/api/auth/github/callback", request.url).toString();
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: redirectUri,
    scope: "read:user user:email",
    state,
  });

  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}
