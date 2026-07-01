# Quick Context Load
Product: BharatHunt — product showcase + discovery platform for India's builder community
Stack: Next.js 14, Supabase (Postgres + Auth), Cloudinary, Tailwind CSS, shadcn/Radix
Phase: MVP — building core loop (auth, product upload, feedback, ranking, home, dashboard)

Rules:
- TypeScript strict, no `any`, no `as Type` casts
- Server Components by default; `'use client'` only for interactivity
- All DB calls via Supabase client, never raw fetch to Postgres
- Images always through Cloudinary (never Supabase Storage)
- View counting via product_events table (Postgres) — no Redis for MVP
- RLS enabled on all Supabase tables
- Named exports only (except Next.js pages/layouts)
- Zod validation at every API route boundary

Key docs:
- Core: docs/core/project-context.md, architecture.md, tech-stack.md, code-standards.md
- Data: docs/reference/data-model.md
- Features: docs/features/mvp.md, full-features-roadmap.md
- Build plan: docs/reference/build-plan.md
- Progress: docs/reference/progress-tracker.md
