# Decision Log

## 2026-06-28: Cloudinary over Supabase Storage
**Decision:** Use Cloudinary for all image uploads and storage
**Reason:** Auto WebP conversion, on-the-fly transforms, built-in CDN, better image optimization. Supabase Storage serves raw files without transforms.

## 2026-06-28: Postgres-only for MVP (no Redis/Docker)
**Decision:** Removed Redis and Docker. All view counting, dedup, and rate limiting via Postgres (`product_events` table + RPC function).
**Reason:** Simplifies setup — only need a Supabase project, no Docker, no Upstash. Postgres handles MVP traffic fine. Can add Redis in Phase 2 if needed.

## 2026-06-28: Supabase JS client over ORM
**Decision:** Use Supabase JS client for all DB queries (no Prisma/Drizzle)
**Reason:** Simple queries, typed client, built-in RLS enforcement, less overhead for MVP scope.

## 2026-06-28: ISR over SSR
**Decision:** Use Incremental Static Regeneration (ISR) for browse pages
**Reason:** Better performance, lower server load. 60-300s staleness acceptable for browse pages. Dynamic (no cache) for personalized pages (dashboard).

## 2026-06-28: App Router (Next.js 14)
**Decision:** Use App Router with Server Components
**Reason:** Server Components reduce client JS bundle, better SEO with streaming, native ISR support.

## 2026-06-28: No ORM — Supabase client
**Decision:** Use Supabase JS client directly instead of Prisma/Drizzle/Turso
**Reason:** Supabase client provides typed queries, RLS enforcement at client level, less abstraction overhead. Schema managed via Supabase UI/migrations.

## 2026-06-28: 4-field structured feedback
**Decision:** Fixed structured feedback (Loved / Didn't work / Suggestion / Rating) instead of free-form text
**Reason:** Higher quality feedback, easier to analyze, prevents empty/low-effort submissions. Aligns with AI summary in Phase 3.
