"use client";

import { useState } from "react";
import { ArrowUpRight, MonitorPlay, X } from "lucide-react";

export function LiveDemoPanel({ liveUrl, title }: { liveUrl: string; title: string }) {
  const [showEmbed, setShowEmbed] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hw-btn hw-btn-primary px-5 py-2.5"
        >
          <span>Open Live Demo</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={() => setShowEmbed((v) => !v)}
          className="hw-btn hw-btn-surface px-4 py-2.5"
        >
          {showEmbed ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close Preview</span>
            </>
          ) : (
            <>
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              <span>Preview Inline</span>
            </>
          )}
        </button>
      </div>

      {showEmbed && (
        <div className="hw-card overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-[var(--border)] bg-[var(--surface-recessed)] px-3 py-2 font-mono text-[11px] text-[var(--ink-muted)]">
            <span className="truncate">{liveUrl}</span>
            <span className="shrink-0 font-bold text-[var(--ink)]">SANDBOX</span>
          </div>
          <iframe
            src={liveUrl}
            title={`${title} live demo preview`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="h-[460px] w-full bg-white"
          />
        </div>
      )}
    </div>
  );
}
