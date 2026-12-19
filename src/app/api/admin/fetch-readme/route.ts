import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

function parseGitHubRepo(input: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(input.trim());
    if (!u.hostname.endsWith("github.com")) return null;
    const parts = u.pathname.replace(/^\/+|\/+$/g, "").split("/");
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

function extractMermaid(markdown: string): string {
  const match = markdown.match(/```mermaid\s*\n([\s\S]*?)```/i);
  return match ? match[1].trim() : "";
}

function extractArchitectureNotes(markdown: string): string {
  const match = markdown.match(
    /^#{1,3}\s+.*(?:architecture|how it works|system design).*$\n([\s\S]*?)(?=\n#{1,3}\s+|\Z)/im
  );
  if (!match) return "";
  return match[1]
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 1200);
}

function extractSummary(markdown: string, fallback: string): string {
  if (fallback.trim()) return fallback.trim().slice(0, 220);
  const lines = markdown
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("![") && !l.startsWith("[![") && !l.startsWith("```"));
  return (lines[0] || "").replace(/[*_`]/g, "").slice(0, 220);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { repoUrl?: string };
    const repoUrl = (body.repoUrl ?? "").trim();
    const parsed = parseGitHubRepo(repoUrl);
    if (!parsed) {
      return NextResponse.json(
        { error: "Please enter a valid GitHub repository URL (https://github.com/owner/repo)." },
        { status: 400 }
      );
    }

    const { owner, repo } = parsed;
    let title = repo.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    let summaryFallback = "";
    let liveUrl = "";
    let techStack: string[] = [];
    let defaultBranch = "main";

    try {
      const metaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (metaRes.ok) {
        const meta = (await metaRes.json()) as {
          name?: string;
          description?: string | null;
          homepage?: string | null;
          topics?: string[];
          language?: string | null;
          default_branch?: string;
        };
        if (meta.name) {
          title = meta.name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        }
        summaryFallback = meta.description || "";
        liveUrl = meta.homepage || "";
        defaultBranch = meta.default_branch || "main";
        const tags = [...(meta.topics || [])];
        if (meta.language && !tags.includes(meta.language)) tags.unshift(meta.language);
        techStack = tags.slice(0, 8);
      }
    } catch {
      // proceed to README fetch directly
    }

    let markdown = "";
    let readmeUrl = `https://github.com/${owner}/${repo}#readme`;
    const candidates = [
      `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/README.md`,
      `https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`,
      `https://raw.githubusercontent.com/${owner}/${repo}/master/README.md`,
    ];

    for (const url of candidates) {
      const res = await fetch(url);
      if (res.ok) {
        markdown = await res.text();
        readmeUrl = url;
        break;
      }
    }

    if (!markdown && !summaryFallback) {
      return NextResponse.json(
        { error: "Could not read README.md from this repository (is it private?)." },
        { status: 404 }
      );
    }

    const mermaidDiagram = extractMermaid(markdown);
    const architectureNotes = extractArchitectureNotes(markdown);
    const summary = extractSummary(markdown, summaryFallback);

    return NextResponse.json({
      title,
      summary,
      description: markdown.slice(0, 10000),
      techStack,
      liveUrl,
      repoUrl,
      readmeUrl,
      architectureNotes,
      mermaidDiagram,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch repository details." },
      { status: 500 }
    );
  }
}
