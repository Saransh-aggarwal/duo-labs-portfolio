"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Users,
  UserPlus,
} from "lucide-react";
import type { VisibilityManifest } from "@/lib/types";
import { ThemeSwipeToggle } from "@/components/theme/ThemeSwipeToggle";

interface AdminSidebarProps {
  studioName: string;
  visibility: VisibilityManifest;
  userLabel: string;
}

function formatBadge(published: number, enabled: boolean): string {
  if (!enabled) return "OFF";
  return `${published}`;
}

export function AdminSidebar({ studioName, visibility, userLabel }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const items = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: null, dimmed: false },
    { href: "/admin/studio", label: "Studio Settings", icon: Settings, badge: null, dimmed: false },
    {
      href: "/admin/team",
      label: "Team",
      icon: Users,
      badge: formatBadge(visibility.counts.party.published, visibility.toggles.party),
      dimmed: !visibility.sections.party,
    },
    {
      href: "/admin/projects",
      label: "Projects",
      icon: FolderKanban,
      badge: formatBadge(visibility.counts.projects.published, visibility.toggles.projects),
      dimmed: !visibility.sections.projects,
    },
    {
      href: "/admin/experience",
      label: "Experience",
      icon: Briefcase,
      badge: formatBadge(
        visibility.counts.experience.published,
        visibility.toggles.experience
      ),
      dimmed: !visibility.sections.experience,
    },
    {
      href: "/admin/collaborators",
      label: "Allies",
      icon: UserPlus,
      badge: formatBadge(
        visibility.counts.collaborators.published,
        visibility.toggles.collaborators
      ),
      dimmed: !visibility.sections.collaborators,
    },
    {
      href: "/admin/messages",
      label: "Messages",
      icon: Mail,
      badge:
        visibility.counts.contact.unreadMessages > 0
          ? `${visibility.counts.contact.unreadMessages} new`
          : null,
      dimmed: false,
    },
    {
      href: "/admin/notifications",
      label: "Gmail & Alerts",
      icon: Bell,
      badge: null,
      dimmed: false,
    },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b-2 border-[var(--border)] bg-[var(--surface)] lg:min-h-screen lg:w-64 lg:border-r-2 lg:border-b-0">
      <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--border)] p-4">
        <div>
          <p className="font-display-retro text-xs font-bold text-[var(--ink)]">
            GM CONSOLE
          </p>
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            {studioName}
          </p>
        </div>
        <ThemeSwipeToggle className="h-8 px-2 text-[10px]" />
      </div>

      <nav className="flex flex-wrap gap-1.5 p-3 lg:flex-1 lg:flex-col lg:gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between gap-2 border-2 px-3 py-2 font-mono text-xs font-bold uppercase transition-colors ${
                active
                  ? "border-[var(--border)] bg-[var(--primary)] text-[var(--primary-ink)] shadow-[2px_2px_0_0_var(--shadow-color)]"
                  : "border-transparent text-[var(--ink-muted)] hover:border-[var(--border-subtle)] hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)]"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`tabular px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-black/20 text-[var(--primary-ink)]"
                      : item.dimmed
                      ? "border border-[var(--status-limited)] text-[var(--status-limited)]"
                      : "bg-[var(--surface-recessed)] text-[var(--ink-muted)]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--border)] p-3 lg:flex-col lg:items-stretch">
        <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
          Signed in: <strong className="text-[var(--ink)]">{userLabel}</strong>
        </p>
        <div className="flex gap-2">
          <Link href="/" className="hw-btn hw-btn-surface h-8 flex-1 px-2 text-[10px]">
            <ExternalLink className="h-3 w-3" />
            <span>View Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
            aria-label="Sign out"
          >
            <LogOut className="h-3 w-3" />
          </button>
        </div>
      </div>
    </aside>
  );
}
