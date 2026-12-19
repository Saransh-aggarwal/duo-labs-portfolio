"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";

export type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  isAnimating: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  isAnimating: false,
  toggleTheme: () => {},
});

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const [isAnimating, setIsAnimating] = useState(false);

  const applyTheme = useCallback((next: ThemeMode) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("duo-theme", next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    if (isAnimating) return;
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      applyTheme(next);
      return;
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof doc.startViewTransition === "function") {
      setIsAnimating(true);
      const transition = doc.startViewTransition(() => {
        applyTheme(next);
      });
      transition.finished.finally(() => {
        setIsAnimating(false);
      });
      return;
    }

    // GSAP full-screen curtain sweep fallback
    const curtain = document.getElementById("theme-wipe-curtain");
    if (!curtain) {
      applyTheme(next);
      return;
    }

    setIsAnimating(true);
    curtain.style.backgroundColor = next === "dark" ? "#0B0E17" : "#F5F3EE";
    gsap.killTweensOf(curtain);
    gsap
      .timeline({
        onComplete: () => {
          setIsAnimating(false);
        },
      })
      .set(curtain, { transformOrigin: "left center", scaleX: 0 })
      .to(curtain, { scaleX: 1, duration: 0.32, ease: "power3.inOut" })
      .call(() => applyTheme(next))
      .set(curtain, { transformOrigin: "right center" })
      .to(curtain, { scaleX: 0, duration: 0.32, ease: "power3.inOut" });
  }, [applyTheme, isAnimating, theme]);

  return (
    <ThemeContext.Provider value={{ theme, isAnimating, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
