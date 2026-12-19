import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="border border-[var(--border-subtle)] bg-[var(--surface-recessed)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--ink)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--primary)] underline underline-offset-4 hover:opacity-80"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownProse({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block (skip mermaid blocks rendered separately if duplicated)
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      if (lang.toLowerCase() !== "mermaid") {
        blocks.push(
          <pre
            key={`code-${i}`}
            className="hw-well overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--ink)]"
          >
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
      }
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h4 key={`h4-${i}`} className="mt-6 text-base font-bold text-[var(--ink)]">
          {renderInline(line.slice(4))}
        </h4>
      );
      i += 1;
      continue;
    }

    if (line.startsWith("## ") || line.startsWith("# ")) {
      const text = line.replace(/^#+\s+/, "");
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="mt-6 border-b border-[var(--border-subtle)] pb-1.5 text-lg font-bold text-[var(--ink)]"
        >
          {renderInline(text)}
        </h3>
      );
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(line.trim())) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="ml-5 list-disc space-y-1.5 text-sm text-[var(--ink-muted)]">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
        {renderInline(line)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-3">{blocks}</div>;
}
