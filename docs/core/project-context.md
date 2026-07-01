# BharatHunt — Project Context

## What we're building
Product showcase + discovery platform for India's builder community.
**Core loop:** Creator uploads product → Community discovers → Gives structured feedback → Product ranks on merit.

## Domain: bharathunt.org
## Tagline: Build karein. Launch karein. Rank karein.
## Status: MVP build phase

## Who uses it
- **Creators** — indie devs, startup founders, designers (existing community: 1500 members)
- **Visitors** — builders who discover, upvote, and review products

## Current phase: MVP
MVP scope = auth + product upload + structured feedback + basic ranking + home + dashboard.
No AI, no badges, no leaderboards, no search, no email yet.
See `features/mvp.md` for full MVP checklist.

## Repo structure
```
/app                    Next.js App Router pages + layouts
/app/api               API routes (server-side only)
/components            Shared UI components
/components/ui         Base design system components
/features              Feature-scoped components + hooks + utils
  /features/products
  /features/feedback
  /features/auth
  /features/dashboard
/lib                   Shared utilities
  /lib/supabase        Supabase client (server + client)
  /lib/cloudinary      Upload helpers
  /lib/rate-limit      View counting + rate limiting
  /lib/logger          Structured logger
  /lib/validations     Shared Zod schemas
/types                 Global TypeScript types
/docs                  This context system
```

## Key constraints
- All DB calls via Supabase client — never raw fetch to Postgres
- Images always through Cloudinary (never Supabase Storage)
- View counting via product_events table (Postgres) — dedup per IP per 24h, no Redis for MVP
- RLS enabled on all Supabase tables — never use service role key client-side
- All user-facing pages must be Server Components by default; opt into `use client` only for interactivity

## Phase gating
| Phase | Trigger |
|-------|---------|
| MVP | Now |
| Phase 2 (search, follow, email) | 200+ products on platform |
| Phase 3 (AI summary, leaderboards) | 500+ products |
| Phase 4 (monetization) | Proven traction |
