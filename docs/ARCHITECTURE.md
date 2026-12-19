# Architecture Guide

This document details the engineering architecture behind **DUO // LABS**.

## 1. Request Lifecycle & Performance Strategy

- **Static-First Public Frontend (`/`):** Rendered as React Server Components and cached via Next.js `unstable_cache` with tag `portfolio` (`revalidate = 3600`). Public visitors do not hit Postgres on normal page loads.
- **On-Demand ISR Invalidation:** Every admin mutation in `src/app/admin/actions.ts` and contact form submission calls `revalidatePortfolio()`, invoking `revalidateTag("portfolio", "max")` and `revalidatePath()` so updates appear immediately without a full redeploy.
- **Code-Split Admin Bundle:** All CMS forms, tables, and upload handlers live under `/admin/*`, keeping the public `/` bundle lightweight.

## 2. Dual-Mode Storage Layer (`src/lib/store.ts`)

`portfolioStore` exposes a single async CRUD interface backed by two modes:

1. **Postgres Mode (`DATABASE_URL` set):** Uses **Neon Serverless HTTP (`@neondatabase/serverless`) + Drizzle ORM** (`src/db/schema.ts`). On first read against an empty database, `seedPostgresIfEmpty()` populates the starter schema automatically.
2. **Zero-Config JSON Mode (`DATABASE_URL` unset):** Reads/writes `.data/portfolio.json` locally (or `/tmp/duo-labs-portfolio.json` with in-memory fallback on serverless environments), letting you test and preview `/admin` immediately before provisioning a database.

## 3. Hide-If-Empty Visibility Engine (`src/lib/visibility.ts`)

`computeVisibility(data)` is a pure function that evaluates **published-only** rows:

| Section | Condition to Show | Nav Behavior |
| :--- | :--- | :--- |
| Team (`party`) | `members.filter(published).length > 0` | Label switches to `Builder` when count is 1, `Team` when 2+ |
| Projects | `projects.filter(published).length > 0` | Hidden when 0 published |
| Experience | `experiences.filter(published).length > 0` | Hidden when 0 published (even if drafts exist) |
| Allies | `collaborators.filter(published).length > 0` | Hidden when 0 published |
| Contact | `contactEmail \|\| bookingUrl \|\| contactFormEnabled` | Hidden when all three are empty/off |

## 4. Theme Swipe Animation (`ThemeProvider.tsx`)

- **Default:** Strictly `light` (`#F5F3EE` stone canvas), enforced by an inline no-FOUC script in `src/app/layout.tsx`.
- **Transition:** Prefers the native **View Transitions API** animating `::view-transition-new(root)` with `clip-path: inset(0 100% 0 0) -> inset(0 0% 0 0)` (`680ms cubic-bezier(0.76, 0, 0.24, 1)`).
- **Fallback:** Uses a GSAP-animated full-screen curtain (`#theme-wipe-curtain`) in browsers without View Transitions support.
- **Accessibility:** Switches instantaneously when `prefers-reduced-motion: reduce` is enabled.

## 5. Cursor-Reactive Motion Islands

- **`CoOpAutomaton.tsx`**: Inline SVG with a single passive `pointermove` listener throttled via `requestAnimationFrame` and `gsap.quickTo()` transforms for both pupils (`atan2`), antennae rotation, and the horizontal chest fader.
- **`ParallaxBentoCard.tsx`**: GPU-composited `rotateX/rotateY` tilt (`transformPerspective: 900`), staggered internal depth shifts (`data-parallax-media`, `data-parallax-badge`), and a magnetic bottom rail indicator.
- **`ScrollReveal.tsx`**: Uses `gsap.matchMedia()` so scroll reveals never run under reduced-motion settings.

## 6. Security & Authentication (`src/lib/auth.ts` & `src/proxy.ts`)

- **Session Cookies:** Signed with HMAC-SHA256 using the Web Crypto API (`HttpOnly`, `SameSite=Lax`, `Secure` in production).
- **Edge Route Proxy (`src/proxy.ts`):** Blocks unauthenticated navigation to `/admin/*` (except `/admin/login`).
- **Action-Level Guard:** Every Server Action and `/api/upload` route calls `requireAdmin()` / `getAdminSession()`.
- **GitHub OAuth Allowlist:** Only accounts listed in `ADMIN_GITHUB_ALLOWLIST` can sign in via GitHub OAuth.
- **Contact Form Protection:** Zod validation + hidden `website` honeypot field.
