import type { PortfolioData } from "@/lib/types";

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  settings: {
    id: "default",
    studioName: "DUO // LABS",
    tagline: "Two Builders. AI, Web & Systems.",
    heroSubtitle:
      "We design and ship production AI workflows, high-speed web apps, and scalable cloud systems — built end-to-end by a focused two-person studio.",
    studioNote:
      "Currently getting our collective setup ready — add or edit our team, projects, and experience anytime from the GM Console.",
    availabilityStatus: "open",
    availabilityLabel: "OPEN FOR PROJECTS",
    contactEmail: "hello@duolabs.dev",
    contactPhone: "",
    notificationWebhookUrl: "",
    gmailUser: "",
    gmailAppPasswordEnc: "",
    notificationEmails: [],
    bookingUrl: "",
    location: "Remote · Global",
    contactFormEnabled: true,
    sectionToggles: {
      party: true,
      projects: true,
      experience: true,
      collaborators: true,
      contact: true,
    },
    socials: {
      github: "https://github.com/Saransh-aggarwal",
    },
    updatedAt: "2026-12-19T00:00:00.000Z",
  },
  members: [
    {
      id: "member-p1",
      slotLabel: "P1",
      name: "Builder One",
      role: "Frontend & Motion Engineer",
      specialty: "Design Systems · Interactive UI",
      bio: "Turns ambitious product concepts into crisp, accessible, sub-second React and Next.js interfaces with purposeful motion.",
      avatarUrl: "",
      skills: [
        { name: "Next.js", level: 92 },
        { name: "TypeScript", level: 90 },
        { name: "GSAP / Motion", level: 86 },
        { name: "CSS Systems", level: 94 },
      ],
      email: "",
      phone: "",
      githubUrl: "https://github.com/Saransh-aggarwal",
      linkedinUrl: "",
      websiteUrl: "",
      published: true,
      sortOrder: 1,
    },
    {
      id: "member-p2",
      slotLabel: "P2",
      name: "Builder Two",
      role: "Backend & Cloud Engineer",
      specialty: "APIs · Postgres · Performance",
      bio: "Architects reliable serverless APIs, real-time workflows, and edge-cached databases that keep products snappy under load.",
      avatarUrl: "",
      skills: [
        { name: "Node.js", level: 91 },
        { name: "PostgreSQL", level: 88 },
        { name: "REST / GraphQL", level: 90 },
        { name: "Vercel / Cloud", level: 85 },
      ],
      email: "",
      phone: "",
      githubUrl: "",
      linkedinUrl: "",
      websiteUrl: "",
      published: true,
      sortOrder: 2,
    },
  ],
  projects: [
    {
      id: "proj-synthflow",
      title: "SynthFlow Studio",
      slug: "synthflow-studio",
      summary:
        "Browser-based audio workflow sequencer and automation studio with low-latency step routing and modular controls.",
      description: `## Overview
Built as a cohesive full-stack SaaS prototype featuring tactile sequencer tracks, Web Audio scheduling, keyboard-first shortcuts, and instant project state persistence.

### Key Highlights
- Sub-10ms lookahead audio scheduling using Web Audio API clock primitives
- Modular step tracks with mute/solo routing and automation lanes
- Optimistic state sync with Postgres snapshots for instant session recovery
- Zero-jank 60fps canvas & SVG parameter feedback`,
      category: "SaaS App",
      contributor: "CO-OP",
      techStack: ["Next.js", "TypeScript", "Web Audio", "Postgres"],
      thumbnailUrl: "/images/project-synth.jpg",
      liveUrl: "https://synthflow.example.com",
      repoUrl: "https://github.com/Saransh-aggarwal",
      readmeUrl: "",
      architectureNotes:
        "Separates the real-time Web Audio clock engine from React UI state so knob drags and sequencer playback never trigger heavy re-renders. Preset snapshots sync asynchronously to Postgres via debounced Server Actions.",
      mermaidDiagram: `flowchart LR
  UI["React Control Deck"] --> State["Zustand Pattern Store"]
  State --> Engine["Web Audio Scheduler"]
  Engine --> Output["AudioContext Master Bus"]
  State -. "Debounced Save" .-> API["Next.js Server Action"]
  API --> DB[("Neon Postgres")]`,
      featured: true,
      published: true,
      sortOrder: 1,
      updatedAt: "2026-12-18T12:00:00.000Z",
    },
    {
      id: "proj-apex-commerce",
      title: "Apex Storefront OS",
      slug: "apex-storefront-os",
      summary:
        "High-speed headless commerce workspace pairing edge-cached product pages with a live conversion analytics dashboard.",
      description: `## Overview
Engineered for rapid merchandising teams: instant optimistic inventory edits, edge-rendered storefront previews, and streaming order metrics.

### Engineering Outcomes
- Edge-cached storefront pages achieving sub-50ms TTFB globally
- On-demand ISR invalidation after inventory or pricing updates
- Typed Drizzle ORM schema for products, orders, and conversion events
- Accessible, responsive admin controls built for desktop and mobile`,
      category: "E-Commerce",
      contributor: "P1",
      techStack: ["Next.js", "Drizzle", "Tailwind", "Edge ISR"],
      thumbnailUrl: "/images/project-commerce.jpg",
      liveUrl: "https://apex-storefront.example.com",
      repoUrl: "https://github.com/Saransh-aggarwal",
      readmeUrl: "",
      architectureNotes:
        "Public storefront routes serve pre-rendered HTML from Vercel's global Edge CDN. Admin inventory updates hit Postgres through Zod-validated Server Actions and trigger targeted cache tag revalidation.",
      mermaidDiagram: `flowchart TD
  Shopper["Storefront Visitor"] --> CDN["Vercel Edge CDN (ISR)"]
  CDN --> Store["Next.js RSC Pages"]
  Admin["Merchant Admin"] --> Action["Server Action + Zod"]
  Action --> DB[("Postgres + Drizzle")]
  Action -. "revalidateTag()" .-> CDN`,
      featured: true,
      published: true,
      sortOrder: 2,
      updatedAt: "2026-12-17T10:30:00.000Z",
    },
    {
      id: "proj-telemetry-board",
      title: "Telemetry Whiteboard",
      slug: "telemetry-whiteboard",
      summary:
        "Multiplayer architecture canvas with live co-op cursors, node health graphs, and real-time latency telemetry.",
      description: `## Overview
Private client engagement combining collaborative diagramming with live operational telemetry. Includes presence indicators, conflict-free node updates, and dark-room readability.

### Privacy Note
Source repository is kept private under client NDA — the Source button hides automatically on the frontend.`,
      category: "Realtime Tool",
      contributor: "P2",
      techStack: ["TypeScript", "WebSockets", "SVG", "Redis"],
      thumbnailUrl: "/images/project-realtime.jpg",
      liveUrl: "https://telemetry.example.com",
      repoUrl: "",
      readmeUrl: "",
      architectureNotes:
        "Uses a lightweight WebSocket relay backed by Redis Pub/Sub to fan out cursor coordinates and node graph mutations across connected collaborators with minimal latency.",
      mermaidDiagram: `sequenceDiagram
  participant P1 as Client P1
  participant WS as WebSocket Gateway
  participant R as Redis Pub/Sub
  participant P2 as Client P2
  P1->>WS: Node Move / Cursor Frame
  WS->>R: Publish Room Event
  R-->>WS: Broadcast Delta
  WS-->>P2: Synced Canvas State (<20ms)`,
      featured: false,
      published: true,
      sortOrder: 3,
      updatedAt: "2026-12-15T15:00:00.000Z",
    },
  ],
  experiences: [
    {
      id: "exp-1",
      role: "Co-Founders & Full-Stack Engineers",
      organization: "DUO // LABS Collective",
      period: "2025 — Present",
      description:
        "Partnering with early-stage startups and creators to design, build, and launch fast web applications, MVPs, and internal tools.",
      contributor: "CO-OP",
      published: true,
      sortOrder: 1,
    },
    {
      id: "exp-2",
      role: "Freelance Frontend & Product Builders",
      organization: "Independent Client Work",
      period: "2023 — 2025",
      description:
        "Shipped responsive marketing sites, analytics dashboards, and API integrations with a strict focus on speed and clean maintainability.",
      contributor: "P1",
      published: true,
      sortOrder: 2,
    },
  ],
  collaborators: [
    {
      id: "ally-1",
      name: "Maya Lin",
      role: "Product Lead",
      company: "Northstar Tools",
      avatarUrl: "",
      quote:
        "They communicated clearly, shipped ahead of schedule, and delivered an interface that genuinely feels fast to use.",
      websiteUrl: "",
      published: true,
      sortOrder: 1,
    },
    {
      id: "ally-2",
      name: "Rohan Verma",
      role: "Engineering Manager",
      company: "Cloudbridge Studio",
      avatarUrl: "",
      quote:
        "Clean architecture, sensible defaults, and zero bloat. Easy to hand off and iterate on after launch.",
      websiteUrl: "",
      published: true,
      sortOrder: 2,
    },
  ],
  messages: [],
};
