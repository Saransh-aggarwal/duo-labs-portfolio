import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getAdminSession,
  isPasswordConfigured,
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
  if (await getAdminSession()) redirect("/admin");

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
        passwordEnabled={isPasswordConfigured()}
        errorParam={params.error}
        nextPath={params.next || "/admin"}
      />
    </main>
  );
}
