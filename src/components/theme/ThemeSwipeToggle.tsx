"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeSwipeToggle({ className = "" }: { className?: string }) {
  const { theme, isAnimating, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      id="theme-swipe-toggle"
      type="button"
      onClick={handleClick}
      disabled={isAnimating}
      aria-label={isDark ? "Expand light mode" : "Expand dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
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
