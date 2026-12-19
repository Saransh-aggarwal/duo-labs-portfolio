"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

interface MermaidViewerProps {
  diagram: string;
  title?: string;
}

export function MermaidViewer({ diagram, title = "Architecture Diagram" }: MermaidViewerProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svgHtml, setSvgHtml] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [scale, setScale] = useState<number>(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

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

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  const zoomIn = () => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))));
  const zoomOut = () => setScale((s) => Math.max(0.4, Number((s - 0.25).toFixed(2))));
  const resetView = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    setPos({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey && !isFullscreen) return;
    e.preventDefault();
    if (e.deltaY < 0) zoomIn();
    else zoomOut();
  };

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] bg-[var(--surface-recessed)] px-3 py-2">
      <span className="font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
        {title} · Drag to pan
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={zoomOut}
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
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          onClick={zoomIn}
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
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`relative flex select-none items-center justify-center overflow-hidden bg-[var(--surface)] ${
        isFullscreen ? "h-[calc(100vh-56px)]" : "min-h-[340px]"
      } ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
    >
      {error ? (
        <div className="p-6 font-mono text-xs text-[var(--status-booked)]">
          Diagram syntax error: {error}
        </div>
      ) : svgHtml ? (
        <div
          data-mermaid-canvas=""
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`,
            transformOrigin: "center center",
            transition: dragging ? "none" : "transform 120ms ease-out",
          }}
          className="p-6 [&_svg]:max-w-none"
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
