"use client";

import { useEffect, useRef, useState } from "react";

export function StickyRobotMascot() {
  const svgRef = useRef<SVGSVGElement>(null);
  const leftPupilRef = useRef<SVGGElement>(null);
  const rightPupilRef = useRef<SVGGElement>(null);
  const antennaRef = useRef<SVGGElement>(null);
  const [wink, setWink] = useState(false);
  const [hop, setHop] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cachedRect = svg.getBoundingClientRect();
    const updateRect = () => {
      cachedRect = svg.getBoundingClientRect();
    };
    window.addEventListener("resize", updateRect, { passive: true });

    let rafId = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const cx = cachedRect.left + cachedRect.width / 2;
        const cy = cachedRect.top + cachedRect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
        const dist = Math.min(2.8, Math.hypot(e.clientX - cx, e.clientY - cy) / 95);
        const tx = (Math.cos(angle) * dist).toFixed(2);
        const ty = (Math.sin(angle) * dist).toFixed(2);
        const transform = `translate3d(${tx}px, ${ty}px, 0)`;

        if (leftPupilRef.current) leftPupilRef.current.style.transform = transform;
        if (rightPupilRef.current) rightPupilRef.current.style.transform = transform;

        if (antennaRef.current) {
          const sway = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 20;
          antennaRef.current.style.transform = `rotate(${sway.toFixed(1)}deg)`;
        }
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const winkTimer = window.setInterval(() => {
      setWink(true);
      window.setTimeout(() => setWink(false), 260);
    }, 5200);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateRect);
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
      title="DUO Bot — tracks your cursor! Click to wink"
      className="robot-mascot-shell inline-flex h-11 w-11 shrink-0 items-center justify-center sm:h-12 sm:w-12"
      style={{
        transform: hop ? "translateY(-3px) rotate(-6deg) scale(1.06)" : "translateY(0) rotate(0deg) scale(1)",
        transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 52 52"
        className="h-11 w-11 overflow-visible sm:h-12 sm:w-12"
      >
        {/* Antenna with glowing emerald beacon */}
        <g
          ref={antennaRef}
          id="nav-robot-antenna"
          style={{
            transformOrigin: "26px 12px",
            transition: "transform 180ms ease-out",
          }}
        >
          <line
            x1="26"
            y1="12"
            x2="26"
            y2="4.5"
            stroke="var(--border)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle
            cx="26"
            cy="3.5"
            r="3.6"
            fill="#10B981"
            stroke="var(--border)"
            strokeWidth="1.8"
          />
        </g>

        {/* Contrasting ear pods */}
        <rect
          x="2.5"
          y="22"
          width="5.5"
          height="12"
          rx="2.5"
          fill="#2563EB"
          stroke="var(--border)"
          strokeWidth="2"
        />
        <rect
          x="44"
          y="22"
          width="5.5"
          height="12"
          rx="2.5"
          fill="#06B6D4"
          stroke="var(--border)"
          strokeWidth="2"
        />

        {/* Hard offset shadow for standout pop */}
        <rect x="9.5" y="14.5" width="36" height="30" rx="10" fill="var(--shadow-color)" opacity="0.25" />

        {/* High-contrast robot chassis */}
        <rect
          x="7.5"
          y="12"
          width="37"
          height="30"
          rx="10"
          fill="var(--robot-body)"
          stroke="var(--border)"
          strokeWidth="2.6"
        />

        {/* Top gloss highlight */}
        <rect x="13" y="14.5" width="14" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.55" />

        {/* Deep obsidian visor screen */}
        <rect
          x="11.5"
          y="18.5"
          width="29"
          height="15.5"
          rx="6"
          fill="#0B0E14"
          stroke="var(--border)"
          strokeWidth="1.8"
        />

        {/* Left luminous eye */}
        <g
          ref={leftPupilRef}
          id="nav-robot-pupil-left"
          style={{ transition: "transform 70ms ease-out" }}
        >
          <circle cx="20" cy="26.2" r="4" fill="#38BDF8" />
          <circle cx="21.2" cy="24.9" r="1.4" fill="#FFFFFF" />
        </g>

        {/* Right luminous eye (winks!) */}
        <g
          ref={rightPupilRef}
          id="nav-robot-pupil-right"
          style={{ transition: "transform 70ms ease-out" }}
        >
          {wink ? (
            <path
              d="M28 26.5 Q32 23 36 26.5"
              fill="none"
              stroke="#FDE047"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle cx="32" cy="26.2" r="4" fill="#38BDF8" />
              <circle cx="33.2" cy="24.9" r="1.4" fill="#FFFFFF" />
            </>
          )}
        </g>

        {/* Cheerful LED smile bar */}
        <rect x="20.5" y="36.2" width="11" height="2.6" rx="1.3" fill="#0B0E14" opacity="0.78" />
      </svg>
    </span>
  );
}
