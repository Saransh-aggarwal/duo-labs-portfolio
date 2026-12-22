# DUO // LABS — Retro-Modern Studio Portfolio & GM Console CMS

A high-performance, flexible **2-person (or solo / 1–N) freelance studio portfolio** built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **GSAP**, and a built-in **Admin Panel (`/admin`)** with automatic **hide-if-empty** section and navigation rendering.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Saransh-aggarwal/duo-labs-portfolio)

---

## Features

- **Light-First Retro Hardware Aesthetic + Animated Dark Swipe**
  - Defaults to **Light Mode** (*Retro Synth Lab*: warm stone `#F5F3EE`, crisp `#161922` ink, cobalt `#2563EB`, amber `#F59E0B`).
  - Toggle switches to **Dark Mode** (*16-Bit Arcade Night*: midnight navy `#0B0E17`, arcade gold `#FFD700`, cyan `#00F0FF`, emerald `#39FF14`) with a **full-screen curtain swipe animation** (View Transitions API + GSAP fallback).
- **Cursor-Reactive GPU Motion Islands**
  - **Co-Op Automaton (`CoOpAutomaton.tsx`)**: Lightweight inline SVG robot whose eyes track cursor direction (`atan2`), antennae sway, and chest fader slider slides horizontally with pointer X. Click to blink.
  - **Multi-Plane Parallax Cards (`ParallaxBentoCard.tsx`)**: 3D tilt, staggered internal depth layers, and a magnetic bottom cursor rail.
  - Respects `prefers-reduced-motion: reduce` automatically.
- **Strict "Hide-If-Empty" Visibility Engine**
  - If a section (`Team`, `Projects`, `Experience`, `Allies`, or `Contact`) has **0 published items**, both its navigation tab and page section vanish from the rendered HTML.
  - Optional card fields (`Live Demo`, `Source Repo`, `Quote`, `Booking URL`) hide cleanly when empty.
- **Flexible Team Roster**
  - Add, edit, reorder, or unpublish builders in `/admin/team`. Layout adapts automatically: `0` = hidden, `1` = solo spotlight, `2` = duo split, `3+` = multi-column grid.
- **GM Console Admin Panel (`/admin`)**
  - Live **Frontend Visibility Bar** displaying `LIVE` vs `HIDDEN` status pills per section.
  - Full CRUD for Studio Settings, Team, Projects (with image upload), Experience, Collaborators, and Client Messages.
  - Protected via **GitHub OAuth (allowlisted accounts)** or **Studio Passcode**.
- **Zero-Config Dual-Mode Storage**
  - Works out of the box locally with zero database setup (JSON store in `.data/portfolio.json`).
  - Upgrades seamlessly to **Neon Serverless Postgres + Drizzle ORM** the moment `DATABASE_URL` is configured.

---

## Architecture Overview

```text
Public Visitor ──▶ Vercel Edge CDN (ISR Cached HTML, zero DB hit per view)
                        ▲
                        │ revalidateTag("portfolio") on save
Admin (/admin) ──▶ Next.js Server Actions + Zod ──▶ Neon Postgres (or JSON fallback)
               └── /api/upload                  ──▶ Vercel Blob (or local /public/uploads)
```

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Deep dive into data flow, caching, visibility engine, motion islands, and security.
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) — Step-by-step Vercel, Neon Postgres, Vercel Blob, and GitHub OAuth setup.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the portfolio, and [http://localhost:3000/admin](http://localhost:3000/admin) to open the GM Console.

For admin access, set `ADMIN_PASSWORD` and a separate random `SESSION_SECRET` in `.env.local` and restart the server. Configure deployment variables separately. There is no default login.

### Verification Commands

```bash
npx tsx scripts/verify-visibility.ts   # Verify hide-if-empty & team-size logic
npx tsc --noEmit                       # TypeScript check
npm run lint                           # ESLint check
npm run build                          # Production build
```

---

## Environment Variables

Copy `.env.example` to `.env.local` for production configuration:

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Optional | Neon/Postgres connection string (enables Postgres + Drizzle mode) |
| `BLOB_READ_WRITE_TOKEN` | Optional | Vercel Blob token for cloud image uploads |
| `ADMIN_PASSWORD` | Required unless using GitHub OAuth | Custom passcode for `/admin/login` |
| `SESSION_SECRET` | Required for admin access | Secret for signing HMAC-SHA256 admin session cookies |
| `GITHUB_CLIENT_ID` | Optional | Enables GitHub OAuth login for `/admin` |
| `GITHUB_CLIENT_SECRET` | Optional | GitHub OAuth app secret |
| `ADMIN_GITHUB_ALLOWLIST` | Required for GitHub OAuth | Comma-separated GitHub usernames/emails allowed into `/admin` |

---

## License

MIT
