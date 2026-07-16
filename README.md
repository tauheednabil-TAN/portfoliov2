# Nabil's Café ☕ — Interactive Anime Portfolio

An interactive 2D-anime portfolio where anime-Nabil lives in a cozy coffee shop
and reacts to everything the visitor does: RAG chat in character, real
Google-Calendar coffee booking, posts, a gamified roadmap, and a fast
`/simple` view for recruiters.

## Stack

- **Next.js** (App Router, TypeScript) on **Vercel** free tier
- **Supabase** — Postgres + pgvector (RAG), Storage (post images)
- **Gemini API** — chat + embeddings (server-side only)
- **Google Calendar + Gmail APIs** — booking & approval flow
- **Tailwind CSS v4 + Framer Motion**

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values (see comments in the file)
npm run dev                  # http://localhost:3000
```

- Supabase migrations live in `supabase/migrations/` — run them in the
  Supabase SQL editor in order (0001 enables pgvector + the knowledge tables).
- Generate the admin password hash:
  `node scripts/hash-password.mjs "your-password"` → paste the output into
  `ADMIN_PASSWORD_HASH`. Set `SESSION_SECRET` to a long random string.
- First run: log into `/admin`, open Knowledge, press **Seed starter content**
  to load the about-me knowledge base (needs `GEMINI_API_KEY` + Supabase vars).
- Google OAuth setup is documented in `GOOGLE_SETUP.md` (generated in Phase 3).
- Scene video/poster assets go in `public/scene/` — specs and generation
  prompts per state are in `ASSET_GUIDE.md` (generated in Phase 1).

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. Import the repo in Vercel (framework auto-detected).
3. Add every variable from `.env.example` in Project → Settings →
   Environment Variables; set `NEXT_PUBLIC_SITE_URL` to the assigned
   `*.vercel.app` URL.

## Build phases

0. ✅ Scaffold (this) — Next.js + Tailwind + Supabase client, deployable
1. ✅ Scene engine — state machine, video crossfades, speech bubbles, `ASSET_GUIDE.md`
2. ✅ Chat + RAG — pgvector pipeline, persona, streaming, rate limiting
3. ✅ Booking — Calendar availability, Gmail approval, Meet + `.ics`
4. ✅ Posts + full admin portal (auth first)
5. ✅ Roadmap tree map + admin tree editor
6. ✅ Simple view, SEO/OG, accessibility, sitemap + robots
