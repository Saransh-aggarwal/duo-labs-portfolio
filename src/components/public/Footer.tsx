import Link from "next/link";
import type { StudioSettings, VisibilityManifest } from "@/lib/types";

export function Footer({
  settings,
  navItems,
}: {
  settings: StudioSettings;
  navItems: VisibilityManifest["navItems"];
}) {
  return (
    <footer className="mt-8 border-t-2 border-[var(--border)] bg-[var(--bg-alt)]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="font-display-retro text-sm font-bold text-[var(--ink)]">
            {settings.studioName}
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
            Fast web builds · Built with Next.js & GSAP · Hosted on Vercel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs font-bold uppercase text-[var(--ink-muted)]">
          {navItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className="hover:text-[var(--ink)]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/admin"
            prefetch={false}
            className="text-[var(--primary)] hover:underline"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
