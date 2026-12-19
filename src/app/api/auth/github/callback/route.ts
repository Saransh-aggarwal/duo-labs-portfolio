import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getAdminAllowlist,
  isGitHubOAuthConfigured,
  setSessionCookie,
  signSession,
} from "@/lib/auth";

export async function GET(request: Request) {
  if (!isGitHubOAuthConfigured()) {
    return NextResponse.redirect(new URL("/admin/login?error=github_unconfigured", request.url));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expectedState = jar.get("duo_oauth_state")?.value;
  jar.delete("duo_oauth_state");

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/admin/login?error=oauth_state", request.url));
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/admin/login?error=oauth_token", request.url));
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
      },
    });
    const ghUser = (await userRes.json()) as { login?: string; email?: string | null };
    const login = (ghUser.login ?? "").toLowerCase();
    const email = (ghUser.email ?? "").toLowerCase();

    const allowlist = getAdminAllowlist();
    const allowed =
      allowlist.length > 0 && (allowlist.includes(login) || (email && allowlist.includes(email)));

    if (!allowed) {
      return NextResponse.redirect(new URL("/admin/login?error=access_denied", request.url));
    }

    const sessionToken = await signSession(ghUser.login || "github-admin", "github");
    await setSessionCookie(sessionToken);
    return NextResponse.redirect(new URL("/admin", request.url));
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=oauth_failed", request.url));
  }
}
