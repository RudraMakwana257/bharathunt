# Build Plan

## Overview
BharatHunt MVP: Product showcase platform for India's builder community.
Build order is dependency-driven — each step is functional before next starts.

## Phase: Project Setup

### Step 1: Repository + CI
- Initialize Next.js 14 with App Router
- Configure TypeScript strict mode
- Set up Tailwind CSS with brand colors
- Set up ESLint + Prettier
- Create GitHub Actions CI (lint, typecheck)
- Files: package.json, tsconfig.json, tailwind.config.ts, .eslintrc, .github/workflows/ci.yml

### Step 2: Database Schema + Supabase
- Create Supabase project
- Run SQL schema (tables, indexes, RLS policies)
- Create profiles trigger (auto-create on auth signup)
- Set up Supabase JS client lib (server + client)
- Files: lib/supabase/server.ts, lib/supabase/client.ts, lib/supabase/admin.ts, db/migrations/

### Step 3: Auth Integration
- Email/password signup + login pages
- Google OAuth setup
- middleware.ts for route protection
- Profile creation on signup
- AuthGuard component
- Files: app/(auth)/login/page.tsx, app/(auth)/signup/page.tsx, middleware.ts, features/auth/

## Phase: Core Product Features

### Step 4: Product Upload
- Product form with all fields
- Cloudinary upload API route
- Draft/publish workflow
- Files: app/submit/page.tsx, app/api/products/route.ts, app/api/upload/image/route.ts, features/products/ProductForm.tsx

### Step 5: Product Page
- Product detail with all sections
- SEO meta tags + dynamic OG image
- Related products sidebar
- Files: app/products/[slug]/page.tsx, features/products/

### Step 6: Home Page
- Newly Launched section (paginated, 12 per page)
- Category filter tabs
- Trending Today section (top 5, 24h)
- Files: app/page.tsx, features/home/

## Phase: Community Interactions

### Step 7: Upvote + Bookmark
- Toggle upvote with optimistic UI
- Toggle bookmark (private)
- Files: features/interactions/UpvoteButton.tsx, features/interactions/BookmarkButton.tsx, app/api/products/[slug]/upvote/route.ts, app/api/products/[slug]/bookmark/route.ts

### Step 8: Comments
- Submit comment, list comments
- 1-level threaded replies
- Files: features/interactions/CommentSection.tsx, app/api/products/[slug]/comments/route.ts

### Step 9: Structured Feedback
- 4-field feedback form (Loved, Didn't work, Suggestion, Rating)
- Feedback list on product page
- Rate limiting (1 per user per product per 24h)
- Files: features/feedback/FeedbackForm.tsx, features/feedback/FeedbackList.tsx, app/api/products/[slug]/feedback/route.ts

## Phase: Ranking + Dashboard

### Step 10: Ranking System
- View counter via product_events table (dedup per IP per 24h)
- Cron: cleanup old product_events (optional, every 24h)
- Cron: recalculate scores (every 15 min)
- Files: app/api/cron/cleanup-events/route.ts, app/api/cron/recalculate-scores/route.ts, lib/rate-limit.ts

### Step 11: Creator Dashboard
- Stats cards (views, upvotes, comments, feedback)
- Products list with edit/unpublish
- Feedback inbox
- Notifications (in-app, basic)
- Files: app/dashboard/page.tsx, app/api/dashboard/stats/route.ts, app/api/dashboard/notifications/route.ts, features/dashboard/

## Phase: Polish

### Step 12: Analytics
- PostHog setup (server + client)
- Event tracking for key actions
- Files: lib/posthog.tsx, app/providers.tsx

### Step 13: Polish
- Loading skeletons for all pages
- Error boundaries
- Empty states
- Mobile responsive (375px to 1440px)
- Edge case handling (network errors, rate limits, concurrent edits)
- Lighthouse optimization

## Deployment
- Vercel project setup
- Environment variables configuration
- Custom domain (bharathunt.org)
- Production CI/CD (auto-deploy on merge to main)
- Health check endpoint (/api/health)
