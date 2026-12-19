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

interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  isAnimating: boolean;
  toggleTheme: (origin?: ThemeOrigin) => void;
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

  const toggleTheme = useCallback(
    (origin?: ThemeOrigin) => {
      if (isAnimating) return;
      const next: ThemeMode = theme === "light" ? "dark" : "light";
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        applyTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth * 0.82;
      const y = origin?.y ?? 32;
      const maxX = Math.max(x, window.innerWidth - x);
      const maxY = Math.max(y, window.innerHeight - y);
      const endRadius = Math.ceil(Math.hypot(maxX, maxY)) + 24;

      const root = document.documentElement;
      root.style.setProperty("--theme-x", `${x}px`);
      root.style.setProperty("--theme-y", `${y}px`);
      root.style.setProperty("--theme-r", `${endRadius}px`);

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

      // GSAP expanding circle fallback
      const curtain = document.getElementById("theme-wipe-curtain");
      if (!curtain) {
        applyTheme(next);
        return;
      }

      setIsAnimating(true);
      const targetScale = Math.ceil((endRadius * 2) / 24);
      curtain.style.left = `${x}px`;
      curtain.style.top = `${y}px`;
      curtain.style.backgroundColor = next === "dark" ? "#0D0E12" : "#F5F3EE";
      gsap.killTweensOf(curtain);
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(curtain, { opacity: 0, scale: 0 });
            setIsAnimating(false);
          },
        })
        .set(curtain, { opacity: 1, scale: 0 })
        .to(curtain, { scale: targetScale, duration: 0.42, ease: "power2.inOut" })
        .call(() => applyTheme(next))
        .to(curtain, { opacity: 0, duration: 0.24, ease: "power1.out" });
    },
    [applyTheme, isAnimating, theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, isAnimating, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
