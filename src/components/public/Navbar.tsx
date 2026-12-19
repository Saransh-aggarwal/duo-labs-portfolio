"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import type { VisibilityManifest } from "@/lib/types";
import { ThemeSwipeToggle } from "@/components/theme/ThemeSwipeToggle";

interface NavbarProps {
  studioName: string;
  navItems: VisibilityManifest["navItems"];
}

export function Navbar({ studioName, navItems }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="font-display-retro flex items-center gap-2 whitespace-nowrap text-xs font-bold tracking-tight text-[var(--ink)] sm:text-base"
        >
          <span
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[var(--border)] bg-[var(--primary)] font-mono text-xs font-bold text-[var(--primary-ink)] shadow-[2px_2px_0_0_var(--shadow-color)]"
            aria-hidden="true"
          >
            2P
          </span>
          <span>{studioName}</span>
        </Link>

        {/* Desktop Dynamic Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              data-nav-key={item.key}
              className="px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwipeToggle />
          <Link
            href="/admin"
            id="nav-admin-link"
            title="GM Console (Admin)"
            className="hw-btn hw-btn-surface hidden h-9 px-3 text-xs sm:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ADMIN</span>
          </Link>
          <button
            type="button"
            id="mobile-menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="hw-btn hw-btn-surface h-9 w-9 p-0 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t-2 border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-2">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                data-nav-key={item.key}
                onClick={() => setOpen(false)}
                className="border-2 border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--ink)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="hw-btn hw-btn-primary mt-1 h-10 w-full"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>GM Console (Admin)</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
