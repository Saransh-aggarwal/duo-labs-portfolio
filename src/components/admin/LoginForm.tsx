"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface LoginFormProps {
  githubEnabled: boolean;
  demoPasscodeHint: string | null;
  errorParam?: string;
  nextPath: string;
}

const errorMessages: Record<string, string> = {
  access_denied: "Your GitHub account is not on the ADMIN_GITHUB_ALLOWLIST.",
  oauth_state: "OAuth session expired. Please try again.",
  oauth_token: "Could not complete GitHub sign-in.",
  oauth_failed: "GitHub authentication failed.",
  github_unconfigured: "GitHub OAuth is not configured on this deployment.",
};

export function LoginForm({
  githubEnabled,
  demoPasscodeHint,
  errorParam,
  nextPath,
}: LoginFormProps) {
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    errorParam ? errorMessages[errorParam] || "Sign-in failed." : ""
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ passcode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Invalid passcode.");
        setLoading(false);
        return;
      }
      // Full browser navigation ensures the new HttpOnly cookie is immediately sent to /admin
      const target = nextPath && nextPath.startsWith("/admin") ? nextPath : "/admin";
      window.location.assign(target);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="hw-card w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 border-b-2 border-[var(--border-subtle)] pb-4">
        <p className="font-mono text-xs font-bold uppercase text-[var(--primary)]">
          PROTECTED AREA
        </p>
        <h1 className="font-display-retro mt-1 text-2xl font-bold text-[var(--ink)]">
          GM Console Login
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Sign in to manage team members, projects, experience, allies, section
          toggles, and client messages.
        </p>
      </div>

      {githubEnabled && (
        <div className="mb-5">
          <a href="/api/auth/github" className="hw-btn hw-btn-primary w-full py-3">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>Continue with GitHub</span>
          </a>
          <p className="mt-2 text-center font-mono text-[10px] text-[var(--ink-muted)]">
            Restricted to ADMIN_GITHUB_ALLOWLIST accounts
          </p>
        </div>
      )}

      {demoPasscodeHint && (
        <div className="hw-well mb-4 space-y-2 p-3 font-mono text-xs text-[var(--ink)]">
          <p className="font-bold uppercase text-[var(--primary)]">
            Zero-Config Demo Mode
          </p>
          <p className="text-[var(--ink-muted)]">
            Set <code className="text-[var(--ink)]">ADMIN_PASSWORD</code> in Vercel
            before going public. Current demo passcode:
          </p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <code className="font-bold text-[var(--ink)]">{demoPasscodeHint}</code>
            <button
              type="button"
              id="fill-demo-passcode"
              onClick={() => setPasscode(demoPasscodeHint)}
              className="hw-btn hw-btn-surface h-7 px-2.5 text-[10px]"
            >
              Fill Passcode
            </button>
          </div>
        </div>
      )}

      <form id="admin-login-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-passcode" className="hw-label">
            Studio Passcode
          </label>
          <div className="relative flex items-center">
            <input
              id="admin-passcode"
              type={showPasscode ? "text" : "password"}
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter studio passcode"
              className="hw-input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPasscode((v) => !v)}
              aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
              className="absolute right-2.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p className="border-2 border-[var(--status-booked)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]">
            {error}
          </p>
        )}

        <button
          id="admin-login-submit"
          type="submit"
          disabled={loading}
          className="hw-btn hw-btn-accent w-full py-3"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? "Signing in..." : "Enter GM Console"}</span>
        </button>
      </form>
    </div>
  );
}
