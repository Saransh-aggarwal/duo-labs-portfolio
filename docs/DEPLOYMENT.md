# Deployment Guide (Vercel + GitHub)

## 1. One-Click Vercel Deploy

1. Click **Deploy with Vercel** in the README (or open [vercel.com/new](https://vercel.com/new) and import `Saransh-aggarwal/duo-labs-portfolio`).
2. Keep the detected **Next.js** framework preset — no custom build command required.
3. Add recommended environment variables (see below) and click **Deploy**.

> The site runs immediately even before attaching a database (using zero-config demo mode). For persistent production storage across serverless cold starts, connect **Neon Postgres** below.

## 2. Persistent Database (Neon Postgres)

1. In your Vercel project, go to **Storage → Create Database → Neon Postgres** (or create a free project at neon.tech).
2. Vercel automatically injects `DATABASE_URL`.
3. Push the Drizzle schema once from your machine:
   ```bash
   DATABASE_URL="your_neon_url" npx drizzle-kit push
   ```
4. Load `/` or `/admin` — the app auto-seeds initial studio data on first run if `studio_settings` is empty.

## 3. Cloud Image Uploads (Vercel Blob)

1. In Vercel **Storage → Create Database → Blob**.
2. Vercel automatically sets `BLOB_READ_WRITE_TOKEN`.
3. All uploads in `/admin/projects` automatically store in Vercel Blob and serve over Vercel's CDN.

## 4. Locking Down `/admin` (Required for Public Production)

Choose one or both options in **Vercel → Settings → Environment Variables**:

### Option A — GitHub OAuth Allowlist (Recommended for 2-Person Team)
1. Create a GitHub OAuth App under **GitHub → Settings → Developer settings → OAuth Apps**.
2. Set **Authorization callback URL** to:
   `https://<your-domain>.vercel.app/api/auth/github/callback`
3. Add these environment variables in Vercel:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `ADMIN_GITHUB_ALLOWLIST=github_user_1,github_user_2`
   - `SESSION_SECRET=<random-32-char-string>`

### Option B — Studio Passcode
- Set `ADMIN_PASSWORD=<strong-passcode>` and `SESSION_SECRET=<random-32-char-string>`.
- There is no default passcode. Without a session secret and a configured login method the dashboard stays locked.

## 5. Custom Domain & Verification

1. Attach your domain under **Vercel → Settings → Domains**.
2. Run a quick Lighthouse audit on `/` to verify Performance, Accessibility, Best Practices, and SEO.
3. Log in to `/admin`, update studio details/team/projects, and confirm changes appear immediately on `/`.
