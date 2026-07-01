# API Contracts

## Auth

### POST /api/auth/signup
- Auth: None
- Body: `{ email: string, password: string }`
- Success: `{ user: { id, email }, session: { access_token, refresh_token } }`
- Errors: 400 (invalid input), 409 (email exists)

### POST /api/auth/login
- Auth: None
- Body: `{ email: string, password: string }`
- Success: `{ user: { id, email, profile }, session }`
- Errors: 400, 401 (invalid credentials)

### POST /api/auth/google
- Auth: None
- Body: `{ id_token: string }`
- Success: Same as login
- Errors: 401

### POST /api/auth/logout
- Auth: Required
- Body: None
- Success: `{ success: true }`

## Products

### GET /api/products
- Auth: None
- Query: `page, limit, category, sort (trending|newest|upvotes|feedback)`
- Success: `{ data: Product[], meta: { total, page, limit, hasMore } }`
- Note: Returns published products only. If user is authenticated, includes user_upvoted and user_bookmarked flags.

### GET /api/products/[slug]
- Auth: None
- Success: `{ data: Product }` (with creator profile, upvote/bookmark flags if authed)
- Errors: 404

### POST /api/products
- Auth: Required (creator)
- Body: `{ name, tagline, description?, hero_image_url?, screenshot_urls?, video_url?, website_url?, github_url?, pricing_type, pricing_amount?, category, tags?, status? }`
- Success: `{ data: Product }`
- Errors: 400 (validation), 401

### PUT /api/products/[id]
- Auth: Required (creator of product)
- Body: Same as POST (partial updates)
- Success: `{ data: Product }`
- Errors: 400, 401, 403 (not owner)

### DELETE /api/products/[id]
- Auth: Required (creator of product)
- Success: `{ success: true }`
- Errors: 401, 403

## Feedback

### GET /api/products/[slug]/feedback
- Auth: None
- Query: `page, limit`
- Success: `{ data: Feedback[], meta: { total, page, limit } }`
- Note: Each feedback includes user profile (username, display_name, avatar_url)

### POST /api/products/[slug]/feedback
- Auth: Required
- Body: `{ loved?: string, didnt_work?: string, suggestion?: string, rating: 1|2|3|4|5 }`
- Success: `{ data: Feedback }`
- Errors: 400, 401, 429 (rate limited), 409 (already submitted feedback)

### PUT /api/feedback/[id]
- Auth: Required (owner of feedback)
- Body: `{ loved?, didnt_work?, suggestion?, rating? }`
- Success: `{ data: Feedback }`
- Errors: 400, 401, 403 (not owner), 403 (24h edit window expired)

## Upvotes

### POST /api/products/[slug]/upvote
- Auth: Required
- Body: None
- Success: `{ data: { upvoted: boolean, upvote_count: number } }`
- Note: Toggle — if already upvoted, removes it.

## Bookmarks

### POST /api/products/[slug]/bookmark
- Auth: Required
- Body: None
- Success: `{ data: { bookmarked: boolean, bookmark_count: number } }`
- Note: Toggle.

## Comments

### GET /api/products/[slug]/comments
- Auth: None
- Query: `page, limit`
- Success: `{ data: Comment[] (with nested replies), meta: { total, page, limit } }`

### POST /api/products/[slug]/comments
- Auth: Required
- Body: `{ body: string, parent_id?: string }`
- Success: `{ data: Comment }`
- Errors: 400, 401

### DELETE /api/comments/[id]
- Auth: Required (owner of comment)
- Success: `{ success: true }`
- Errors: 401, 403

## Shares

### POST /api/products/[slug]/share
- Auth: None (or optional)
- Body: None
- Success: `{ data: { share_count: number } }`
- Note: Increments share_count and logs product_events

## Reports

### POST /api/products/[slug]/report
- Auth: Required
- Body: `{ reason: string }`
- Success: `{ success: true }`
- Errors: 401, 429 (rate limited via Postgres)

## Upload

### POST /api/upload/image
- Auth: Required
- Body: FormData with `file` (jpg/png/webp, <5MB)
- Success: `{ data: { url: string, public_id: string } }`
- Errors: 400 (invalid file type/size), 401

## Dashboard

### GET /api/dashboard/stats
- Auth: Required (creator)
- Success: `{ data: { total_views, total_upvotes, total_comments, total_feedback, products: Product[] } }`

### GET /api/dashboard/notifications
- Auth: Required
- Query: `page, limit`
- Success: `{ data: Notification[], meta: { total, page, limit, unread_count } }`

### PUT /api/dashboard/notifications/[id]/read
- Auth: Required
- Success: `{ success: true }`

## Cron

### POST /api/cron/sync-views
- Auth: CRON_SECRET header
- Body: None
- Success: `{ success: true, synced: number }`
- Note: Reads product_events, updates products table trend_score

### POST /api/cron/recalculate-scores
- Auth: CRON_SECRET header
- Body: None
- Success: `{ success: true, products_updated: number }`
- Note: Calculates popularity_score and trend_score from product_events table
