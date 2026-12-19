"use client";

import { useRef } from "react";
import gsap from "gsap";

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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width); // 0..1
    const py = (e.clientY - rect.top) / Math.max(1, rect.height); // 0..1

    const rotateY = (px - 0.5) * 6;
    const rotateX = (0.5 - py) * 5;

    gsap.to(card, {
      rotateX,
      rotateY,
      transformPerspective: 900,
      duration: 0.25,
      ease: "power2.out",
      overwrite: "auto",
    });

    const media = card.querySelector<HTMLElement>("[data-parallax-media]");
    if (media) {
      gsap.to(media, {
        x: (px - 0.5) * 8,
        y: (py - 0.5) * 6,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    const badge = card.querySelector<HTMLElement>("[data-parallax-badge]");
    if (badge) {
      gsap.to(badge, {
        x: (px - 0.5) * 14,
        y: (py - 0.5) * 8,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (railRef.current) {
      gsap.to(railRef.current, {
        left: `${Math.max(4, Math.min(82, px * 100 - 8))}%`,
        opacity: 1,
        duration: 0.18,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
    const media = card.querySelector<HTMLElement>("[data-parallax-media]");
    if (media) {
      gsap.to(media, { x: 0, y: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    }
    const badge = card.querySelector<HTMLElement>("[data-parallax-badge]");
    if (badge) {
      gsap.to(badge, { x: 0, y: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    }
    if (railRef.current) {
      gsap.to(railRef.current, { opacity: 0.45, duration: 0.35, overwrite: "auto" });
    }
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transformStyle: "preserve-3d" }}
      className={`hw-card relative overflow-hidden ${className}`}
    >
      {children}
      {/* Magnetic bottom cursor-tracking rail */}
      <div className="relative h-2 w-full border-t-2 border-[var(--border)] bg-[var(--surface-recessed)]">
        <div
          ref={railRef}
          className="absolute top-0 bottom-0 w-[16%] bg-[var(--accent)] opacity-45"
          style={{ left: "10%" }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
