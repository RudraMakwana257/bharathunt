# Progress Tracker

> Last updated: 2026-06-28

## Project Infrastructure

| # | Step | Status | Notes |
|---|------|--------|-------|
| 0 | Documentation system — full docs/ structure, CONTEXT.md, .opencode/ agents & prompts | ✅ Done | 16 files created across docs/ and .opencode/ |
| 1 | Next.js scaffold — app router, Tailwind, brand colors, Geist fonts, tsconfig | ✅ Done | Brand colors (cinnabar/pitch/porcelain/charcoal/ash), Geist via localFont |
| 2 | Docker & Redis removed | ✅ Done | Postgres-only approach — product_events handles views + rate limits |
| 3 | GitHub Actions CI — lint + typecheck + build | ✅ Done | .github/workflows/ci.yml |
| 4 | Supabase client — server + client + admin + middleware | ✅ Done | 4 lib/supabase/ files, full Database type definitions |
| 5 | SQL migration — all tables, RLS, triggers, indexes | ✅ Done | db/migrations/001_schema.sql |
| 6 | Auth pages — login, signup, callback, logout | ✅ Done | Email/password + Google OAuth, middleware route protection |

## MVP Build Order

| # | Step | Status | Notes |
|---|------|--------|-------|
| 1 | Project setup — Next.js + Supabase + Tailwind + Vercel | ✅ Done | Next.js 14.2, Geist fonts, brand colors, GitHub Actions CI, src/ structure |
| 2 | Auth — Supabase Auth, signup/login pages, profile creation | ✅ Done | Login/signup with email+password + Google OAuth, middleware route protection, auth callback, auto profile creation trigger |
| 3 | Product upload — Form, Cloudinary upload, DB save, draft/publish | ✅ Done | ProductForm component, Cloudinary upload API, POST /api/products, /submit page, Zod validation |
| 4 | Product page — Static render, SEO meta, OG image | ✅ Done | /products/[slug] with hero, stats, creator card, links, SEO metadata |
| 5 | Home page — Newly Launched list, Category filter tabs | ✅ Done | Hero section, trending grid, newly launched grid, empty states |
| 6 | Upvote + Bookmark — Simple toggle interactions | ❌ Not started | |
| 7 | Comments — Submit, list, 1-level reply | ❌ Not started | |
| 8 | Structured feedback — Form, list view on product page | ❌ Not started | |
| 9 | Ranking score — product_events view counter, score calculation, cron sync | ❌ Not started | |
| 10 | Trending Today — Score-based sorting on home page | ❌ Not started | |
| 11 | Creator dashboard — Stats, feedback list, notifications | ❌ Not started | |
| 12 | PostHog — Analytics events wired up | ❌ Not started | |
| 13 | Polish — Loading/error/empty states, mobile responsive | ❌ Not started | |

## Definition of Done
- [ ] Any user can sign up and upload a product
- [ ] Any visitor can view products, give feedback, upvote
- [ ] Home page shows trending and new products
- [ ] Creator dashboard shows stats and feedback
- [ ] OG images generated (preview on WhatsApp/Twitter)
- [ ] Lighthouse score > 85 (Performance, SEO, Accessibility)
- [ ] Mobile responsive (375px to 1440px)
- [ ] 50 products manually uploaded before public launch
