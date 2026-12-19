import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  DEMO_ADMIN_PASSCODE,
  isDemoModeAuth,
  isGitHubOAuthConfigured,
} from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const githubEnabled = isGitHubOAuthConfigured();
  const demoMode = isDemoModeAuth();

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-12">
      <div className="mb-4 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>
      </div>
      <LoginForm
        githubEnabled={githubEnabled}
        demoPasscodeHint={demoMode ? DEMO_ADMIN_PASSCODE : null}
        errorParam={params.error}
        nextPath={params.next || "/admin"}
      />
    </main>
  );
}
