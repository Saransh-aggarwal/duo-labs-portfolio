"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

interface MermaidViewerProps {
  diagram: string;
  title?: string;
}

const MIN_SCALE = 0.35;
const MAX_SCALE = 4;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function MermaidViewer({
  diagram,
  title = "Architecture Diagram",
}: MermaidViewerProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [svgHtml, setSvgHtml] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [displayScale, setDisplayScale] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Live transform state kept in refs for 60-120fps pan/pinch with zero React lag
  const transformRef = useRef({ x: 0, y: 0, scale: 1 });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const scaleSyncTimerRef = useRef<number | null>(null);

  const applyTransform = useCallback((immediate = true) => {
    const canvas = canvasRef.current;
    const { x, y, scale } = transformRef.current;
    if (canvas) {
      canvas.style.transition = immediate ? "none" : "transform 160ms ease-out";
      canvas.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    }
    if (immediate) {
      if (scaleSyncTimerRef.current !== null) {
        window.clearTimeout(scaleSyncTimerRef.current);
      }
      scaleSyncTimerRef.current = window.setTimeout(() => {
        setDisplayScale(scale);
      }, 40);
    } else {
      setDisplayScale(scale);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const renderDiagram = async () => {
      try {
        setError("");
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: theme === "dark" ? "dark" : "neutral",
          fontFamily: "var(--font-jetbrains-mono), monospace",
        });
        const id = `duo-mmd-${uid}-${theme}-${Date.now()}`;
        const { svg } = await mermaid.render(id, diagram.trim());
        if (active) setSvgHtml(svg);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not render Mermaid diagram syntax."
          );
        }
      }
    };
    if (diagram.trim()) {
      void renderDiagram();
    }
    return () => {
      active = false;
    };
  }, [diagram, theme, uid]);

  // Native non-passive wheel listener prevents browser page double-zoom on trackpad pinch!
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const t = transformRef.current;

      if (e.ctrlKey || e.metaKey) {
        // Trackpad pinch-to-zoom or Ctrl+Scroll: zoom anchored cleanly under pointer
        const rect = viewport.getBoundingClientRect();
        const cursorX = e.clientX - (rect.left + rect.width / 2);
        const cursorY = e.clientY - (rect.top + rect.height / 2);
        const factor = Math.exp(-e.deltaY * 0.008);
        const nextScale = clamp(t.scale * factor, MIN_SCALE, MAX_SCALE);
        const ratio = nextScale / t.scale;

        transformRef.current = {
          scale: nextScale,
          x: cursorX - (cursorX - t.x) * ratio,
          y: cursorY - (cursorY - t.y) * ratio,
        };
        applyTransform(true);
      } else {
        // Two-finger trackpad scroll / mouse wheel: pan smoothly inside diagram
        transformRef.current = {
          ...t,
          x: t.x - e.deltaX,
          y: t.y - e.deltaY,
        };
        applyTransform(true);
      }
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [applyTransform, isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  useEffect(() => {
    if (svgHtml) {
      applyTransform(false);
    }
  }, [applyTransform, isFullscreen, svgHtml]);

  useEffect(() => {
    return () => {
      if (scaleSyncTimerRef.current !== null) {
        window.clearTimeout(scaleSyncTimerRef.current);
      }
    };
  }, []);

  const zoomStep = (delta: number) => {
    const t = transformRef.current;
    transformRef.current = {
      ...t,
      scale: clamp(Number((t.scale + delta).toFixed(2)), MIN_SCALE, MAX_SCALE),
    };
    applyTransform(false);
  };

  const resetView = () => {
    transformRef.current = { x: 0, y: 0, scale: 1 };
    applyTransform(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      setDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist: Math.max(1, dist), scale: transformRef.current.scale };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      // Mobile 2-finger pinch-to-zoom
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextScale = clamp(
        pinchStartRef.current.scale * (dist / pinchStartRef.current.dist),
        MIN_SCALE,
        MAX_SCALE
      );
      transformRef.current = { ...transformRef.current, scale: nextScale };
      applyTransform(true);
      return;
    }

    if (pointersRef.current.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      transformRef.current = {
        ...transformRef.current,
        x: transformRef.current.x + dx,
        y: transformRef.current.y + dy,
      };
      applyTransform(true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setDragging(false);
    }
  };

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] bg-[var(--surface-recessed)] px-3 py-2">
      <span className="font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
        {title} · Drag / 2-finger pan · Pinch to zoom
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => zoomStep(-0.25)}
          aria-label="Zoom out diagram"
          data-mermaid-action="zoom-out"
          className="hw-btn hw-btn-surface h-8 w-8 p-0"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span
          data-mermaid-scale=""
          className="hw-well tabular min-w-[54px] px-2 py-1 text-center font-mono text-[11px] font-bold text-[var(--ink)]"
        >
          {Math.round(displayScale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomStep(0.25)}
          aria-label="Zoom in diagram"
          data-mermaid-action="zoom-in"
          className="hw-btn hw-btn-surface h-8 w-8 p-0"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset diagram view"
          data-mermaid-action="reset"
          className="hw-btn hw-btn-surface h-8 w-8 p-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setIsFullscreen((v) => !v)}
          aria-label={isFullscreen ? "Exit fullscreen" : "Open fullscreen"}
          data-mermaid-action="fullscreen"
          className="hw-btn hw-btn-primary h-8 px-2.5 text-[11px]"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full Screen</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const canvas = (
    <div
      id="mermaid-viewport"
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: "none", overscrollBehavior: "contain" }}
      className={`relative flex select-none items-center justify-center overflow-hidden bg-[var(--surface)] ${
        isFullscreen ? "h-[calc(100vh-56px)]" : "min-h-[360px]"
      } ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
    >
      {error ? (
        <div className="p-6 font-mono text-xs text-[var(--status-booked)]">
          Diagram syntax error: {error}
        </div>
      ) : svgHtml ? (
        <div
          ref={canvasRef}
          data-mermaid-canvas=""
          style={{
            transform: "translate3d(0px, 0px, 0) scale(1)",
            transformOrigin: "center center",
            willChange: "transform",
          }}
          className="p-6 [&_svg]:h-auto [&_svg]:w-[min(860px,82vw)] [&_svg]:max-w-none"
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      ) : (
        <p className="p-6 font-mono text-xs text-[var(--ink-muted)]">
          Rendering diagram...
        </p>
      )}
    </div>
  );

  if (isFullscreen) {
    return (
      <div
        id="mermaid-fullscreen-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
      >
        {toolbar}
        {canvas}
      </div>
    );
  }

  return (
    <div id="mermaid-viewer" className="hw-card overflow-hidden">
      {toolbar}
      {canvas}
    </div>
  );
}
