"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeSwipeToggle({ className = "" }: { className?: string }) {
  const { theme, isAnimating, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      id="theme-swipe-toggle"
      type="button"
      onClick={toggleTheme}
      disabled={isAnimating}
      aria-label={isDark ? "Swipe to light mode" : "Swipe to dark mode"}
      title={isDark ? "Swipe to Light Mode" : "Swipe to Dark Mode"}
      className={`hw-btn hw-btn-surface h-9 px-3 text-xs ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
          <span>LIGHT</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
          <span>DARK</span>
        </>
      )}
    </button>
  );
}
