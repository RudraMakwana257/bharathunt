# BharatHunt — Data Model

## TypeScript types (source of truth)

```ts
// types/product.types.ts
export type PricingType = 'free' | 'freemium' | 'paid'
export type ProductStatus = 'draft' | 'published'
export type ProductCategory =
  | 'saas' | 'mobile_app' | 'website' | 'ai_tool'
  | 'chrome_extension' | 'ui_kit' | 'open_source' | 'game' | 'other'

export interface Profile {
  id: string
  username: string
  display_name: string
  bio: string | null
  avatar_url: string | null
  website_url: string | null
  twitter_handle: string | null
  created_at: string
}

export interface Product {
  id: string
  creator_id: string
  slug: string
  name: string
  tagline: string
  description: string | null
  hero_image_url: string | null
  screenshot_urls: string[]
  video_url: string | null
  website_url: string | null
  github_url: string | null
  pricing_type: PricingType
  pricing_amount: number | null
  category: ProductCategory
  tags: string[]
  status: ProductStatus
  popularity_score: number
  trend_score: number         // last-24h score only
  view_count: number
  upvote_count: number
  comment_count: number
  feedback_count: number
  share_count: number
  bookmark_count: number
  report_count: number
  avg_rating: number | null
  published_at: string | null
  created_at: string
  updated_at: string
  // joined
  creator?: Profile
  user_upvoted?: boolean      // injected at query time
  user_bookmarked?: boolean
}

export interface Feedback {
  id: string
  product_id: string
  user_id: string
  loved: string | null
  didnt_work: string | null
  suggestion: string | null
  rating: 1 | 2 | 3 | 4 | 5
  created_at: string
  updated_at: string
  // joined
  user?: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>
}

export interface Comment {
  id: string
  product_id: string
  user_id: string
  parent_id: string | null
  body: string
  created_at: string
  user?: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>
  replies?: Comment[]
}

export type NotificationType = 'new_feedback' | 'new_comment' | 'upvote_batch'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  product_id: string
  data: Record<string, unknown>
  read: boolean
  created_at: string
}

export type EventType = 'view' | 'upvote' | 'comment' | 'share' | 'bookmark' | 'feedback' | 'report'
```

## SQL Schema

```sql
-- profiles (extends auth.users)
CREATE TABLE profiles (
  id            uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username      text UNIQUE NOT NULL,
  display_name  text NOT NULL,
  bio           text,
  avatar_url    text,
  website_url   text,
  twitter_handle text,
  created_at    timestamptz DEFAULT now()
);

-- products
CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  slug            text UNIQUE NOT NULL,
  name            text NOT NULL CHECK (char_length(name) <= 60),
  tagline         text NOT NULL CHECK (char_length(tagline) <= 120),
  description     text,
  hero_image_url  text,
  screenshot_urls text[] DEFAULT '{}',
  video_url       text,
  website_url     text,
  github_url      text,
  pricing_type    text NOT NULL DEFAULT 'free'
                    CHECK (pricing_type IN ('free','freemium','paid')),
  pricing_amount  numeric,
  category        text NOT NULL,
  tags            text[] DEFAULT '{}',
  status          text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','published')),
  popularity_score  numeric DEFAULT 0,
  trend_score       numeric DEFAULT 0,
  view_count        integer DEFAULT 0,
  upvote_count      integer DEFAULT 0,
  comment_count     integer DEFAULT 0,
  feedback_count    integer DEFAULT 0,
  share_count       integer DEFAULT 0,
  bookmark_count    integer DEFAULT 0,
  report_count      integer DEFAULT 0,
  avg_rating        numeric,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);
CREATE INDEX idx_products_status_score ON products(status, popularity_score DESC);
CREATE INDEX idx_products_status_trend ON products(status, trend_score DESC);
CREATE INDEX idx_products_creator ON products(creator_id);
CREATE INDEX idx_products_category ON products(category) WHERE status = 'published';

-- feedback
CREATE TABLE feedback (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  loved       text CHECK (char_length(loved) <= 300),
  didnt_work  text CHECK (char_length(didnt_work) <= 300),
  suggestion  text CHECK (char_length(suggestion) <= 300),
  rating      integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE(product_id, user_id)
);
CREATE INDEX idx_feedback_product ON feedback(product_id, created_at DESC);

-- upvotes
CREATE TABLE upvotes (
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
);

-- comments
CREATE TABLE comments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_id   uuid REFERENCES comments(id) ON DELETE CASCADE,
  body        text NOT NULL CHECK (char_length(body) <= 500),
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX idx_comments_product ON comments(product_id, created_at DESC);

-- bookmarks
CREATE TABLE bookmarks (
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, user_id)
);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);

-- product_events (for trending score, retained 7 days)
CREATE TABLE product_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  event_type  text NOT NULL,
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX idx_events_product_time ON product_events(product_id, created_at DESC);
CREATE INDEX idx_events_time ON product_events(created_at DESC);

-- notifications
CREATE TABLE notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        text NOT NULL,
  product_id  uuid REFERENCES products(id) ON DELETE CASCADE,
  data        jsonb DEFAULT '{}',
  read        boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);
CREATE INDEX idx_notifs_user_unread ON notifications(user_id, read) WHERE read = false;
```

## Rate limiting & view counting (Postgres)

All rate limiting and view counting uses Postgres directly (no Redis):

| Use case | Method |
|----------|--------|
| View dedup (per IP per 24h) | `product_events` — check for existing `view` event with same `ip_address` in last 24h |
| View count increment | `increment_view_count()` RPC function |
| Feedback rate limit (1 per product per 24h) | `feedback` table — check for existing entry by `user_id` + `product_id` in last 24h |
| Report rate limit (1 per hour) | `product_events` — check for existing `report` event with same `user_id` in last 1h |

### Key indexes for rate limiting queries
```sql
CREATE INDEX idx_events_type_ip ON product_events(event_type, ip_address, created_at DESC);
CREATE INDEX idx_events_type_user ON product_events(event_type, user_id, created_at DESC) WHERE user_id IS NOT NULL;
```

## Scoring formula
```
popularity_score = (view_count × 1) + (upvote_count × 3) + (comment_count × 5)
                 + (share_count × 6) + (bookmark_count × 4) + (feedback_count × 10)
                 - (report_count × 15)

trend_score = same formula but only events from last 24h
```

## Common queries

```ts
// Home: trending (last 24h)
const { data } = await supabase
  .from('products')
  .select('*, creator:profiles(username, display_name, avatar_url)')
  .eq('status', 'published')
  .order('trend_score', { ascending: false })
  .limit(5)

// Home: newly launched
const { data } = await supabase
  .from('products')
  .select('*, creator:profiles(username, display_name, avatar_url)')
  .eq('status', 'published')
  .order('published_at', { ascending: false })
  .range(offset, offset + 11)

// Product page: check if user upvoted/bookmarked
const { data } = await supabase
  .from('products')
  .select(`
    *,
    creator:profiles(*),
    upvotes!left(user_id),
    bookmarks!left(user_id)
  `)
  .eq('slug', slug)
  .eq('upvotes.user_id', userId)
  .eq('bookmarks.user_id', userId)
  .single()
```
