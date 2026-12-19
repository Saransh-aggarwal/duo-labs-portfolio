"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function CoOpAutomaton() {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const leftPupil = svg.querySelector<SVGGElement>("#automaton-pupil-left");
    const rightPupil = svg.querySelector<SVGGElement>("#automaton-pupil-right");
    const leftAntenna = svg.querySelector<SVGGElement>("#automaton-antenna-left");
    const rightAntenna = svg.querySelector<SVGGElement>("#automaton-antenna-right");
    const sliderThumb = svg.querySelector<SVGGElement>("#automaton-slider-thumb");

    if (!leftPupil || !rightPupil || !sliderThumb) return;

    const lpX = gsap.quickTo(leftPupil, "x", { duration: 0.22, ease: "power3.out" });
    const lpY = gsap.quickTo(leftPupil, "y", { duration: 0.22, ease: "power3.out" });
    const rpX = gsap.quickTo(rightPupil, "x", { duration: 0.22, ease: "power3.out" });
    const rpY = gsap.quickTo(rightPupil, "y", { duration: 0.22, ease: "power3.out" });
    const slX = gsap.quickTo(sliderThumb, "x", { duration: 0.28, ease: "power3.out" });
    const laRot = leftAntenna
      ? gsap.quickTo(leftAntenna, "rotation", { duration: 0.4, ease: "power2.out" })
      : null;
    const raRot = rightAntenna
      ? gsap.quickTo(rightAntenna, "rotation", { duration: 0.4, ease: "power2.out" })
      : null;

    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = svg.getBoundingClientRect();
        const normX = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
        const normY = Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight)));

        // Left eye center relative to viewport (118 / 320, 118 / 260)
        const leftCenterX = rect.left + rect.width * (118 / 320);
        const leftCenterY = rect.top + rect.height * (118 / 260);
        const lAngle = Math.atan2(e.clientY - leftCenterY, e.clientX - leftCenterX);
        const lDist = Math.min(
          9,
          Math.hypot(e.clientX - leftCenterX, e.clientY - leftCenterY) / 28
        );
        lpX(Math.cos(lAngle) * lDist);
        lpY(Math.sin(lAngle) * lDist);

        // Right eye center relative to viewport (202 / 320, 118 / 260)
        const rightCenterX = rect.left + rect.width * (202 / 320);
        const rightCenterY = rect.top + rect.height * (118 / 260);
        const rAngle = Math.atan2(e.clientY - rightCenterY, e.clientX - rightCenterX);
        const rDist = Math.min(
          9,
          Math.hypot(e.clientX - rightCenterX, e.clientY - rightCenterY) / 28
        );
        rpX(Math.cos(rAngle) * rDist);
        rpY(Math.sin(rAngle) * rDist);

        // Horizontal mechanical slider tracks cursor X across viewport
        slX(normX * 124);

        // Subtle antenna sway
        const sway = (normX - 0.5) * 14;
        if (laRot) laRot(sway);
        if (raRot) raRot(sway * 0.8);

        setCoords({
          x: Math.round(normX * 100),
          y: Math.round(normY * 100),
        });
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const handleClick = () => {
    setBlink(true);
    setTimeout(() => setBlink(false), 180);
  };

  return (
    <div
      ref={rootRef}
      id="coop-automaton"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label="Interactive Co-Op Automaton tracks cursor movement. Click to blink."
      className="hw-card relative flex h-full min-h-[300px] cursor-pointer flex-col justify-between p-5 select-none"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
        <span className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: "var(--status-open)" }}
          />
          UNIT // CO-OP 02
        </span>
        <span className="tabular rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-2 py-0.5 text-[10px]">
          X:{String(coords.x).padStart(2, "0")} Y:{String(coords.y).padStart(2, "0")}
        </span>
      </div>

      <div className="my-2 flex flex-1 items-center justify-center">
        <svg
          ref={svgRef}
          viewBox="0 0 320 260"
          className="h-auto w-full max-w-[300px]"
          aria-hidden="true"
        >
          {/* Antennae */}
          <g id="automaton-antenna-left" style={{ transformOrigin: "102px 58px" }}>
            <line
              x1="102"
              y1="58"
              x2="92"
              y2="24"
              stroke="var(--border)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="92"
              cy="20"
              r="7"
              fill="var(--primary)"
              stroke="var(--border)"
              strokeWidth="2.5"
            />
          </g>
          <g id="automaton-antenna-right" style={{ transformOrigin: "218px 58px" }}>
            <line
              x1="218"
              y1="58"
              x2="228"
              y2="24"
              stroke="var(--border)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="228"
              cy="20"
              r="7"
              fill="var(--accent)"
              stroke="var(--border)"
              strokeWidth="2.5"
            />
          </g>

          {/* Outer head chassis shadow */}
          <rect
            x="54"
            y="64"
            width="220"
            height="122"
            rx="12"
            fill="var(--shadow-color)"
          />
          {/* Outer head chassis */}
          <rect
            x="48"
            y="58"
            width="220"
            height="122"
            rx="12"
            fill="var(--surface-recessed)"
            stroke="var(--border)"
            strokeWidth="3.5"
          />

          {/* Side ears / audio jacks */}
          <rect
            x="32"
            y="98"
            width="16"
            height="42"
            rx="4"
            fill="var(--accent)"
            stroke="var(--border)"
            strokeWidth="3"
          />
          <rect
            x="268"
            y="98"
            width="16"
            height="42"
            rx="4"
            fill="var(--primary)"
            stroke="var(--border)"
            strokeWidth="3"
          />

          {/* Visor screen */}
          <rect
            x="66"
            y="76"
            width="184"
            height="86"
            rx="8"
            fill="var(--bg-alt)"
            stroke="var(--border)"
            strokeWidth="3"
          />

          {/* Left Eye Socket */}
          <g>
            <circle
              cx="118"
              cy="118"
              r="24"
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth="3"
            />
            <g
              id="automaton-pupil-left"
              style={{
                transformOrigin: "118px 118px",
                transition: blink ? "transform 90ms ease" : undefined,
              }}
            >
              {blink ? (
                <line
                  x1="106"
                  y1="118"
                  x2="130"
                  y2="118"
                  stroke="var(--ink)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <circle cx="118" cy="118" r="10.5" fill="var(--ink)" />
                  <circle cx="118" cy="118" r="5" fill="var(--primary)" />
                  <circle cx="122" cy="114" r="2.2" fill="#FFFFFF" />
                </>
              )}
            </g>
          </g>

          {/* Right Eye Socket */}
          <g>
            <circle
              cx="202"
              cy="118"
              r="24"
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth="3"
            />
            <g
              id="automaton-pupil-right"
              style={{
                transformOrigin: "202px 118px",
                transition: blink ? "transform 90ms ease" : undefined,
              }}
            >
              {blink ? (
                <line
                  x1="190"
                  y1="118"
                  x2="214"
                  y2="118"
                  stroke="var(--ink)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <circle cx="202" cy="118" r="10.5" fill="var(--ink)" />
                  <circle cx="202" cy="118" r="5" fill="var(--accent)" />
                  <circle cx="206" cy="114" r="2.2" fill="#FFFFFF" />
                </>
              )}
            </g>
          </g>

          {/* Neck connector */}
          <rect
            x="136"
            y="180"
            width="44"
            height="14"
            fill="var(--border)"
          />

          {/* Lower control deck */}
          <rect
            x="64"
            y="194"
            width="192"
            height="48"
            rx="8"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="3"
          />

          {/* Fader rail track */}
          <rect
            x="84"
            y="214"
            width="152"
            height="8"
            rx="4"
            fill="var(--surface-recessed)"
            stroke="var(--border)"
            strokeWidth="2"
          />
          {/* Fader tick marks */}
          <line x1="98" y1="205" x2="98" y2="210" stroke="var(--ink-muted)" strokeWidth="2" />
          <line x1="129" y1="205" x2="129" y2="210" stroke="var(--ink-muted)" strokeWidth="2" />
          <line x1="160" y1="203" x2="160" y2="210" stroke="var(--ink)" strokeWidth="2.5" />
          <line x1="191" y1="205" x2="191" y2="210" stroke="var(--ink-muted)" strokeWidth="2" />
          <line x1="222" y1="205" x2="222" y2="210" stroke="var(--ink-muted)" strokeWidth="2" />

          {/* Moving mechanical fader thumb */}
          <g id="automaton-slider-thumb">
            <rect
              x="86"
              y="206"
              width="24"
              height="24"
              rx="4"
              fill="var(--accent)"
              stroke="var(--border)"
              strokeWidth="2.5"
            />
            <line
              x1="98"
              y1="211"
              x2="98"
              y2="225"
              stroke="var(--border)"
              strokeWidth="2.5"
            />
          </g>
        </svg>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
        <span>MOVE CURSOR TO TRACK</span>
        <span className="font-bold text-[var(--ink)]">CLICK TO BLINK</span>
      </div>
    </div>
  );
}
