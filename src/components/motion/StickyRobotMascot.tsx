"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function StickyRobotMascot() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [wink, setWink] = useState(false);
  const [hop, setHop] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const leftPupil = svg.querySelector<SVGGElement>("#nav-robot-pupil-left");
    const rightPupil = svg.querySelector<SVGGElement>("#nav-robot-pupil-right");
    const antenna = svg.querySelector<SVGGElement>("#nav-robot-antenna");
    if (!leftPupil || !rightPupil) return;

    const lpX = gsap.quickTo(leftPupil, "x", { duration: 0.18, ease: "power3.out" });
    const lpY = gsap.quickTo(leftPupil, "y", { duration: 0.18, ease: "power3.out" });
    const rpX = gsap.quickTo(rightPupil, "x", { duration: 0.18, ease: "power3.out" });
    const rpY = gsap.quickTo(rightPupil, "y", { duration: 0.18, ease: "power3.out" });
    const antRot = antenna
      ? gsap.quickTo(antenna, "rotation", { duration: 0.35, ease: "power2.out" })
      : null;

    let rafId = 0;
    const onPointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = svg.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
        const dist = Math.min(2.6, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        lpX(dx);
        lpY(dy);
        rpX(dx);
        rpY(dy);

        if (antRot) {
          const normX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
          antRot(normX * 18);
        }
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Subtle periodic wink every ~5.5 seconds
    const winkTimer = window.setInterval(() => {
      setWink(true);
      window.setTimeout(() => setWink(false), 260);
    }, 5500);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.clearInterval(winkTimer);
    };
  }, []);

  const triggerWink = () => {
    setWink(true);
    setHop(true);
    window.setTimeout(() => setWink(false), 320);
    window.setTimeout(() => setHop(false), 260);
  };

  return (
    <span
      id="sticky-robot-mascot"
      onClick={triggerWink}
      onMouseEnter={triggerWink}
      title="DUO Bot — tracks your cursor!"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-transform duration-200"
      style={{
        transform: hop ? "translateY(-2px) rotate(-4deg)" : "translateY(0) rotate(0deg)",
      }}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 48 48"
        className="h-10 w-10 overflow-visible"
      >
        {/* Antenna */}
        <g id="nav-robot-antenna" style={{ transformOrigin: "24px 12px" }}>
          <line
            x1="24"
            y1="12"
            x2="24"
            y2="5"
            stroke="var(--border)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="4.2" r="2.8" fill="var(--primary)" stroke="var(--border)" strokeWidth="1.5" />
        </g>

        {/* Ear knobs */}
        <rect
          x="3"
          y="21"
          width="4"
          height="10"
          rx="2"
          fill="var(--accent)"
          stroke="var(--border)"
          strokeWidth="1.8"
        />
        <rect
          x="41"
          y="21"
          width="4"
          height="10"
          rx="2"
          fill="var(--primary)"
          stroke="var(--border)"
          strokeWidth="1.8"
        />

        {/* Sleek rounded robot head */}
        <rect
          x="7"
          y="12"
          width="34"
          height="28"
          rx="9"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="2.4"
        />

        {/* Dark glass visor */}
        <rect
          x="11"
          y="17"
          width="26"
          height="15"
          rx="5.5"
          fill="#0F1117"
          stroke="var(--border)"
          strokeWidth="1.6"
        />

        {/* Left eye */}
        <g id="nav-robot-pupil-left" style={{ transformOrigin: "18.5px 24.5px" }}>
          <circle cx="18.5" cy="24.5" r="3.6" fill="var(--accent)" />
          <circle cx="19.6" cy="23.4" r="1.2" fill="#FFFFFF" />
        </g>

        {/* Right eye (winks!) */}
        <g id="nav-robot-pupil-right" style={{ transformOrigin: "29.5px 24.5px" }}>
          {wink ? (
            <path
              d="M26 24.8 Q29.5 21.8 33 24.8"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle cx="29.5" cy="24.5" r="3.6" fill="var(--primary)" />
              <circle cx="30.6" cy="23.4" r="1.2" fill="#FFFFFF" />
            </>
          )}
        </g>

        {/* Status mouth bar */}
        <rect x="20" y="34.5" width="8" height="2.2" rx="1.1" fill="var(--ink-muted)" opacity="0.7" />
      </svg>
    </span>
  );
}
