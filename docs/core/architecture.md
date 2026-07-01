# BharatHunt — Architecture

## System overview
```
Browser
  ↓
Vercel Edge (Next.js 14 App Router)
  ├── Server Components → Supabase (Postgres + Auth)
  ├── API Routes → Supabase / Cloudinary
  └── Client Components → Supabase Realtime (notifications)

Background
  └── Vercel Cron → /api/cron/sync-views (every 5 min)
                  → /api/cron/recalculate-scores (every 15 min)
```

## Rendering strategy
| Page | Strategy | Why |
|------|----------|-----|
| `/` Home | ISR (revalidate: 60s) | Trending changes frequently |
| `/products/[slug]` | ISR (revalidate: 300s) + streaming | SEO critical |
| `/category/[slug]` | ISR (revalidate: 60s) | Browse page |
| `/dashboard` | Dynamic (no cache) | Personal data |
| `/submit`, `/edit/[slug]` | Client-heavy | Form interactions |
| `/profile/[username]` | ISR (revalidate: 300s) | Public profile |

## Data flow: View counting
```
User visits /products/[slug]
  → API route checks product_events for IP dedup (last 24h)
  → INSERT into product_events (product_id, ip_address, event_type='view')
  → RPC increment_view_count() updates products.view_count
```

## Data flow: Popularity score
```
Cron every 15min:
  SELECT product_id, COUNT(*) FROM product_events
  WHERE created_at > NOW() - INTERVAL '24 hours'
  GROUP BY product_id, event_type
  → Calculate score per product
  → UPDATE products SET popularity_score, trend_score
```

## Auth flow
```
Supabase Auth (JWT)
  ↓
middleware.ts — protects /dashboard, /submit, /edit/*
  ↓
Server Components — createServerClient() reads cookie
API Routes — createServerClient() reads cookie (service role for admin ops only)
```

## Supabase RLS rules (summary)
- `profiles`: Anyone can read. User can only update their own.
- `products`: Anyone can read published. Creator can CRUD their own.
- `feedback`: Anyone can read. User can INSERT once per product. User can UPDATE their own within 24h.
- `upvotes`, `bookmarks`: User can INSERT/DELETE their own.
- `comments`: Anyone can read. User can INSERT. User can DELETE their own.
- `notifications`: User can only read/update their own.
- `product_events`: INSERT only via service role (API routes).

## File upload flow
```
Client picks file
  → /api/upload/image (API route, server-side)
  → Validates: type (jpg/png/webp), size (<5MB)
  → Uploads to Cloudinary with folder: bh/{productId}/
  → Returns Cloudinary URL
  → Client stores URL in form state
```

## Realtime (Supabase)
Used only for: notification bell unread count (in-app only, MVP).
```
Client subscribes to: notifications WHERE user_id = me AND read = false
  → Bell badge updates live
```

## Key architectural decisions
| Decision | Choice | Reason |
|----------|--------|--------|
| Cloudinary vs Supabase Storage | Cloudinary | Auto WebP, on-the-fly transforms, CDN |
| View counting | Postgres (product_events) | MVPs don't need Redis — product_events handles dedup + count in one place |
| No ORM | Supabase JS client | Simple queries; Supabase client is typed |
| ISR over SSR | ISR | Better performance; 60s staleness acceptable for browse pages |
| App Router | Yes | Server Components reduce client JS; better SEO streaming |
