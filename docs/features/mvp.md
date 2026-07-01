# BharatHunt. — MVP Document

> **Version:** 1.0  
> **Domain:** bharathunt.org  
> **Tagline:** *Build karein. Launch karein. Rank karein.*  
> **Status:** Pre-build  
> **Last updated:** 2026-06-28

---

## What is the MVP?

BharatHunt MVP ek lean product showcase platform hai jahan India ke indie builders, startup founders, aur makers apne products list kar sakte hain — aur community se structured feedback pa sakte hain. Sirf core loop:

```
Product upload → Community discovers → Structured feedback → Creator sees dashboard → Ranks on home
```

MVP mein koi AI nahi, koi badges nahi, koi leaderboard nahi. Sirf yeh loop perfect karna hai.

---

## Tech Stack — Finalized

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 14** (App Router) | Full-stack, SSR for SEO, API routes |
| Database | **Supabase (PostgreSQL)** | Managed Postgres + realtime subscriptions |
| Auth | **Supabase Auth** | Built-in with DB, social login easy |
| File storage | **Cloudinary** | Image optimization, CDN, transforms |
| Hosting | **Vercel** | Next.js native, zero config, preview deploys |
| Analytics | **PostHog** | Product analytics, funnels, session replay |
| Caching / Rate limiting | **Postgres** | product_events table + feedback table — no Redis needed for MVP |
| Email | **Resend** | Developer-friendly, React Email templates |
| OG Images | **Vercel OG / @vercel/og** | Dynamic og:image per product page |

### Why Cloudinary alongside Supabase Storage?
Supabase Storage raw files serve karta hai. Cloudinary image transforms deta hai — auto WebP, resize on-the-fly, quality optimization. Product screenshots ke liye Cloudinary better hai.

### Rate limiting & view counting (Postgres — no Redis)
- Rate limiting via `product_events` table (report: 1 per hour) and `feedback` table (feedback: 1 per product per 24h)
- View counting: `product_events` table with IP dedup per 24h, RPC function to increment `products.view_count`

---

## MVP Scope — What's IN

### 1. Authentication
- [ ] Email + password signup/login (Supabase Auth)
- [ ] Google OAuth login
- [ ] Profile: name, bio, avatar, website URL, Twitter handle
- [ ] One account = can be both creator and visitor

### 2. Product Upload (Creator only)
- [ ] Product name (max 60 chars)
- [ ] Tagline (max 120 chars)
- [ ] Description (rich text, max 2000 chars — React Quill or Tiptap)
- [ ] Hero image (1 image, Cloudinary upload, min 1200×630px recommended)
- [ ] Screenshots (max 4 images, Cloudinary)
- [ ] Demo video URL (YouTube or Loom link only — embedded, not hosted)
- [ ] Website URL
- [ ] GitHub URL (optional)
- [ ] Pricing: Free / Freemium / Paid (with price field if Paid)
- [ ] Category (single select — dropdown)
- [ ] Tags (max 5 custom tags)
- [ ] Status: Draft / Published

**Categories available at launch:**
SaaS · Mobile App · Website · AI Tool · Chrome Extension · UI Kit · Open Source · Game · Other

### 3. Structured Feedback (Logged-in visitors)
Four fixed fields — no open-ended "write anything":
- [ ] **Loved:** What worked for you? (text, max 300 chars)
- [ ] **Didn't work:** What was confusing or missing? (text, max 300 chars)
- [ ] **Suggestion:** One thing you'd improve? (text, max 300 chars)
- [ ] **Star rating:** 1–5 stars (required)

One feedback per user per product. Can edit within 24 hours.

### 4. Interactions (Logged-in visitors)
- [ ] Upvote (toggle, shown as count)
- [ ] Comment (text only, max 500 chars, threaded replies — 1 level deep only)
- [ ] Bookmark (private, visible in user's own dashboard)
- [ ] Share button (copies URL to clipboard, shows share count)
- [ ] Report (spam / inappropriate — goes to creator's flagged queue, MVP: email alert to admin)

### 5. Home Page
Three sections, in order:
- [ ] **Trending Today** — top 5 by Popularity Score in last 24h
- [ ] **Newly Launched** — latest 12 products, paginated (12 per page)
- [ ] **Browse by Category** — tab filter (All, SaaS, AI Tool, etc.) applied to Newly Launched

No search in MVP. Discovery is browse-only.

### 6. Product Page
- [ ] Hero image
- [ ] Product name + tagline
- [ ] Creator name + avatar (links to creator profile)
- [ ] Description
- [ ] Screenshots gallery (lightbox)
- [ ] Embedded demo video (if URL provided)
- [ ] Links: Website, GitHub
- [ ] Pricing badge
- [ ] Tags
- [ ] Upvote button + count
- [ ] Share button
- [ ] Feedback section (submit + view all feedback, newest first)
- [ ] Comments section
- [ ] Category + related products (same category, by rank — show 4)

### 7. Creator Dashboard
Visible only to the product's creator:
- [ ] Total views (all-time)
- [ ] Total upvotes
- [ ] Total comments
- [ ] Total feedback received
- [ ] Feedback list (newest first, full text visible)
- [ ] Products list (all products by this creator, with edit/unpublish)
- [ ] Basic notifications (in-app only, MVP — no email yet):
  - New feedback received
  - New comment on your product
  - New upvote (batched — "5 new upvotes today")

### 8. Ranking System

```
Popularity Score =
  (Views × 1)
  + (Upvotes × 3)
  + (Comments × 5)
  + (Shares × 6)
  + (Bookmarks × 4)
  + (Feedback submitted × 10)
  - (Reports × 15)
```

**View counting:** Direct Postgres — `product_events` table records each view with IP dedup per 24h, RPC function increments `products.view_count` atomically.

**Trending Today:** Score filtered to last 24h events only (separate `events` table with timestamps).

### 9. Basic SEO (MVP)
- [ ] Dynamic `<title>` and `<meta description>` per product page
- [ ] Dynamic OG image per product (product name + tagline + hero image via @vercel/og)
- [ ] `/sitemap.xml` auto-generated (Next.js sitemap)
- [ ] `/robots.txt`
- [ ] Canonical URLs

---

## What's NOT in MVP

| Feature | Why excluded |
|---------|-------------|
| AI feedback summary | Need data first — build Phase 3 |
| Badges / achievements | Nice-to-have, not core loop |
| Leaderboards | Need volume of products first |
| Email notifications | Resend integration after MVP |
| Search | Needs scale to be useful |
| Follow creator | Phase 2 |
| Product update posts | Phase 3 |
| Mobile app | Web-first |
| Dark mode | Phase 2 (brand book has it designed) |
| Social share cards (Twitter preview) | MVP has basic OG only |

---

## Database Schema — Core Tables

```sql
-- Users (extends Supabase auth.users)
profiles (
  id uuid PRIMARY KEY REFERENCES auth.users,
  username text UNIQUE,
  display_name text,
  bio text,
  avatar_url text,         -- Cloudinary URL
  website_url text,
  twitter_handle text,
  created_at timestamptz
)

-- Products
products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid REFERENCES profiles(id),
  name text NOT NULL,
  tagline text NOT NULL,
  description text,
  hero_image_url text,     -- Cloudinary URL
  screenshot_urls text[],  -- Array of Cloudinary URLs (max 4)
  video_url text,
  website_url text,
  github_url text,
  pricing_type text,       -- 'free' | 'freemium' | 'paid'
  pricing_amount numeric,
  category text,
  tags text[],             -- Max 5
  status text DEFAULT 'draft',  -- 'draft' | 'published'
  popularity_score numeric DEFAULT 0,
  view_count integer DEFAULT 0,
  upvote_count integer DEFAULT 0,
  comment_count integer DEFAULT 0,
  feedback_count integer DEFAULT 0,
  share_count integer DEFAULT 0,
  bookmark_count integer DEFAULT 0,
  report_count integer DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

-- Feedback
feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  user_id uuid REFERENCES profiles(id),
  loved text,
  didnt_work text,
  suggestion text,
  rating integer CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(product_id, user_id)
)

-- Upvotes
upvotes (
  product_id uuid REFERENCES products(id),
  user_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
)

-- Comments
comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  user_id uuid REFERENCES profiles(id),
  parent_id uuid REFERENCES comments(id),  -- NULL = top-level
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
)

-- Bookmarks
bookmarks (
  product_id uuid REFERENCES products(id),
  user_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
)

-- Events (for trending score calculation)
product_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  event_type text,  -- 'view'|'upvote'|'comment'|'share'|'bookmark'|'feedback'|'report'
  created_at timestamptz DEFAULT now()
)

-- Notifications
notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),  -- recipient
  type text,           -- 'new_feedback'|'new_comment'|'upvote_batch'
  product_id uuid REFERENCES products(id),
  data jsonb,          -- flexible payload
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
)
```

---

## Page Routes — Next.js App Router

```
/                          → Home (trending + new launches)
/products/[slug]           → Product detail page
/submit                    → Upload new product (auth required)
/edit/[slug]               → Edit product (creator only)
/dashboard                 → Creator dashboard (auth required)
/profile/[username]        → Public creator profile
/category/[slug]           → Category browse page
/login                     → Auth page
/signup                    → Auth page
/sitemap.xml               → Auto-generated
/robots.txt                → Static
```

---

## MVP Build Order

Build in this exact sequence — each step is functional before next starts:

1. **Project setup** — Next.js + Supabase + Tailwind + Vercel
2. **Auth** — Supabase Auth, signup/login pages, profile creation
3. **Product upload** — Form, Cloudinary upload, DB save, draft/publish
4. **Product page** — Static render, SEO meta, OG image
5. **Home page** — Newly Launched list, Category filter tabs
6. **Upvote + Bookmark** — Simple toggle interactions
7. **Comments** — Submit, list, 1-level reply
8. **Structured feedback** — Form, list view on product page
9. **Ranking score** — product_events view counter, score calculation, cron sync (Postgres, no Redis)
10. **Trending Today** — Score-based sorting on home page
11. **Creator dashboard** — Stats, feedback list, notifications
12. **PostHog** — Analytics events wired up
13. **Polish** — Loading states, error states, empty states, mobile responsive

---

## Environment Variables Needed

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Resend (email — Phase 2)
RESEND_API_KEY=

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=

# App
NEXT_PUBLIC_APP_URL=https://bharathunt.org
```

---

## Definition of Done — MVP

MVP launch-ready hai jab:
- [ ] Koi bhi user signup karke product upload kar sake
- [ ] Koi bhi visitor product dekh sake, feedback de sake, upvote kar sake
- [ ] Home page par trending aur new products dikh rahe hain
- [ ] Creator dashboard mein stats aur feedback dikh rahi hai
- [ ] OG images ban rahe hain (WhatsApp / Twitter pe share karne par preview aata hai)
- [ ] Lighthouse score > 85 (Performance, SEO, Accessibility)
- [ ] Mobile responsive (375px se 1440px tak)
- [ ] 50 products manually uploaded (community se) before public launch

---

*Next: `bharathunt-full-features.md` for Phase 2+ roadmap*
