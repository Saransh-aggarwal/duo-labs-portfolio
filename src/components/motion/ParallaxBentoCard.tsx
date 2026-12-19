"use client";

import { useRef } from "react";

interface ParallaxBentoCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function ParallaxBentoCard({
  children,
  className = "",
  id,
}: ParallaxBentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);

  const handlePointerEnter = () => {
    const card = cardRef.current;
    if (!card) return;
    rectRef.current = card.getBoundingClientRect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = rectRef.current ?? card.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rotateY = (px - 0.5) * 5;
      const rotateX = (0.5 - py) * 4;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

      const rail = railRef.current;
      if (rail) {
        const travel = Math.max(0, rect.width * 0.84);
        rail.style.transform = `translate3d(${(px * travel).toFixed(1)}px, 0, 0)`;
        rail.style.opacity = "1";
      }
    });
  };

  const handlePointerLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rectRef.current = null;
    const card = cardRef.current;
    if (card) {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
    const rail = railRef.current;
    if (rail) {
      rail.style.opacity = "0.5";
    }
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
      className={`hw-card relative overflow-hidden ${className}`}
    >
      {children}
      {/* GPU-only bottom cursor-tracking rail */}
      <div className="relative h-2 w-full overflow-hidden border-t-2 border-[var(--border)] bg-[var(--surface-recessed)]">
        <div
          ref={railRef}
          className="h-full w-[16%] bg-[var(--accent)] opacity-50 transition-opacity duration-200"
          style={{
            transform: "translate3d(24px, 0, 0)",
            transition: "transform 120ms ease-out, opacity 200ms ease",
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
