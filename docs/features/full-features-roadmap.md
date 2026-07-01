# BharatHunt. — Full Features Roadmap

> **Domain:** bharathunt.org  
> **Tagline:** *Build karein. Launch karein. Rank karein.*  
> **This doc covers:** MVP + Phase 2 + Phase 3 + Phase 4 + Future  
> **Last updated:** 2026-06-28

---

## Feature Build Order — Master View

```
MVP (Month 1–2)          →  Core loop working
Phase 2 (Month 3–4)      →  Retention + discovery
Phase 3 (Month 5–6)      →  AI + deep analytics
Phase 4 (Month 7–9)      →  Monetization + scale
Future                   →  Community + ecosystem
```

---

## MVP — Core Loop

*(Full details in `bharathunt-mvp.md`)*

| Feature | Status |
|---------|--------|
| Email + Google Auth | MVP |
| Product upload (with Cloudinary images) | MVP |
| Structured feedback (4-field form) | MVP |
| Upvote / Bookmark / Comment / Share | MVP |
| Home page (Trending + New + Category tabs) | MVP |
| Product detail page | MVP |
| Creator dashboard (stats + feedback) | MVP |
| Popularity ranking algorithm | MVP |
| In-app notifications (basic) | MVP |
| SEO + OG images | MVP |
| PostHog analytics | MVP |

---

## Phase 2 — Retention & Discovery
*Target: Month 3–4, after 200+ products on platform*

### 2.1 Follow System
- [ ] Follow creator (any logged-in user can follow any creator)
- [ ] Following feed on home page (new tab: "Following") — products from followed creators
- [ ] Follower count on creator profile
- [ ] "X people you follow also upvoted this" social proof on product cards

### 2.2 Search
- [ ] Full-text search (product name, tagline, description, tags) — Postgres `tsvector`
- [ ] Filter by category, pricing type, date range
- [ ] Sort by: Trending, Newest, Most upvoted, Most feedback
- [ ] Search results page with pagination
- [ ] Empty state with suggested products

### 2.3 Email Notifications (Resend)
React Email templates for:
- [ ] Welcome email (on signup)
- [ ] New feedback on your product
- [ ] New comment on your product
- [ ] Your product is trending (entered top 5)
- [ ] Weekly digest: "Your product this week" (views, upvotes, new feedback summary)
- [ ] Weekly digest: "Top products this week" (for non-creators too — discovery email)

Email preferences page: toggle each notification type on/off.

### 2.4 Creator Profile Page (Public)
- [ ] Avatar, name, bio, website, Twitter
- [ ] All published products by this creator (sorted by rank)
- [ ] Total stats: products, total upvotes received, total feedback received
- [ ] Follow button
- [ ] Followers count / Following count

### 2.5 Report System — Improved
- [ ] Report reasons: Spam / Inappropriate content / Fake product / Duplicate
- [ ] Reports go to admin panel (simple Supabase table + email alert)
- [ ] Product auto-hidden if reports > 10 (pending manual review)
- [ ] Admin can: approve / remove / warn creator

### 2.6 Dark Mode
- [ ] System preference detection (prefers-color-scheme)
- [ ] Manual toggle in nav
- [ ] Colors per brand book: `#000103` background, `#fffffb` text inverted
- [ ] Cookie persisted preference

### 2.7 Product Slugs
- [ ] URL-friendly slugs (auto from product name, unique)
- [ ] Custom slug option for creators
- [ ] 301 redirect if slug changes

### 2.8 Shareable Creator Badges (Viral Loop)
- [ ] Auto-generated badge: "My product is ranked #X on BharatHunt."
- [ ] PNG download (generated via @vercel/og)
- [ ] For Twitter/LinkedIn sharing
- [ ] Badge updates live as rank changes

---

## Phase 3 — AI + Deep Analytics
*Target: Month 5–6, after 500+ products, 50+ feedback per product average*

### 3.1 AI Feedback Summary (Anthropic Claude API)
Per product, auto-generated summary from all structured feedback:
- [ ] "What users love most" — synthesized from all `loved` fields
- [ ] "Common pain points" — synthesized from all `didnt_work` fields
- [ ] "Top suggestions" — top 3 themes from `suggestion` fields
- [ ] "Bug reports" — grouped list
- [ ] Summary regenerates when 10+ new feedback added
- [ ] Shown on product page below feedback section
- [ ] Also shown in creator dashboard

**Prompt approach:** Batch all feedback for a product → Claude summarizes into structured JSON → stored in `product_ai_summary` table → displayed with "AI summary" label.

### 3.2 Full Analytics Dashboard (Creator)
Upgrade from MVP basic stats:
- [ ] Views over time graph (7d / 30d / 90d) — Chart.js or Recharts
- [ ] Traffic sources (direct / Twitter / WhatsApp / Google — via PostHog)
- [ ] Upvote trend graph
- [ ] Feedback sentiment score (avg rating over time)
- [ ] Geographic breakdown (country — PostHog geo)
- [ ] Device breakdown (mobile/desktop)
- [ ] Top referrer URLs
- [ ] Rank history (rank on each day — stored daily via cron)
- [ ] Comparison: This week vs last week

### 3.3 Leaderboards
- [ ] Top Products (all-time by popularity score)
- [ ] Top Products This Week
- [ ] Top Creators (by total upvotes received across all products)
- [ ] Top by Category (per category, top 10)
- [ ] Leaderboard updates daily (cron job)
- [ ] Creator's rank shown in their dashboard

### 3.4 Badges System

| Badge | Trigger | Type |
|-------|---------|------|
| Early Adopter | Joined before 1000th user | One-time |
| Founding Creator | One of first 50 product uploads | One-time |
| Product of the Day | Highest score in a 24h window | Daily |
| Product of the Week | Highest weekly score | Weekly |
| 100 Upvotes | Upvote count crosses 100 | Milestone |
| 500 Upvotes | Upvote count crosses 500 | Milestone |
| 1K Views | View count crosses 1000 | Milestone |
| 10K Views | View count crosses 10,000 | Milestone |
| 10 Feedback | First 10 feedback received | Milestone |
| 50 Feedback | 50 feedback on one product | Milestone |
| Verified Creator | Manual — applied for, admin approved | Manual |
| Top Creator | Top 10 on creator leaderboard | Computed weekly |

Badges visible on creator profile + product pages.

### 3.5 Related Products — Improved
- [ ] Related by: same category + overlapping tags (Postgres similarity)
- [ ] "People who viewed this also viewed" (PostHog event-based)
- [ ] Show 6 related products instead of 4

### 3.6 Collections (Curated Lists)
- [ ] Staff picks — admin-curated collections ("Best AI Tools of June 2026")
- [ ] User collections — any logged-in user can create a collection
- [ ] Collection page: title, description, list of products
- [ ] Products can be added to multiple collections
- [ ] Collections discoverable from home page (new section: "Curated Collections")

---

## Phase 4 — Monetization
*Target: Month 7–9, after platform has traction (1000+ products, 5000+ users)*

### 4.1 Featured Launch
- [ ] Creator can pay to feature their product
- [ ] Featured product appears at top of home page (above Trending) for 48 hours
- [ ] "Featured" label on product card
- [ ] Max 1 featured product at a time
- [ ] Price: ₹2,000 per 48-hour slot
- [ ] Booking via Razorpay or Stripe India

### 4.2 Pro Analytics (Subscription)
- [ ] ₹499/month per creator
- [ ] Unlocks: full analytics dashboard (Phase 3.2) + rank history + traffic sources
- [ ] Free tier gets only: views, upvotes, comments, feedback count (no graphs)
- [ ] 7-day free trial on first subscription

### 4.3 Verified Creator Badge
- [ ] One-time ₹999
- [ ] Requirements: 1+ published product + real identity verification (PAN / LinkedIn)
- [ ] Shows checkmark on all products + profile
- [ ] Priority in search results (slight boost)

### 4.4 Sponsored Section
- [ ] "Sponsored" products slot on home page (sidebar or dedicated section)
- [ ] 1 week minimum booking
- [ ] Price: ₹5,000 / week
- [ ] Clearly labeled as sponsored

### 4.5 API Access
- [ ] Read-only public API: product list, product detail, leaderboard
- [ ] Rate limited (100 req/day free, paid tier 10,000 req/day)
- [ ] API key management in creator dashboard
- [ ] Use case: embed product stats on creator's own website

---

## Future / Ecosystem Features
*Month 10+ — only if platform has strong community*

### Community
- [ ] Launch Calendar — creators can book a launch date (like Product Hunt's scheduled launches)
- [ ] Product update posts — creators can post updates/changelogs to their product page
- [ ] Changelog section per product
- [ ] Discussion threads (separate from comments — longer form)
- [ ] Community moderation (trusted members can help moderate)

### Product Features
- [ ] Product comparison tool — side-by-side two products
- [ ] "Similar to" section based on AI embedding similarity
- [ ] Product versioning — v1.0, v2.0 etc. tracked
- [ ] Public roadmap — creator can post upcoming features

### Creator Tools
- [ ] Team accounts — multiple creators for one product
- [ ] Press kit generator — auto PDF with product info, screenshots, stats
- [ ] Referral program — share link → referred signups → credits

### Ecosystem
- [ ] Jobs section — creators can post jobs, visitors can apply
- [ ] Investor connect — verified investors can follow products, creators can opt-in to being discoverable
- [ ] Startup profiles — extended profile for companies (not just individual creators)
- [ ] Funding section — product raised funding? Show it.
- [ ] BharatHunt Picks — weekly newsletter sent to all subscribers

---

## Feature Priority Matrix

| Feature | Impact | Effort | Phase |
|---------|--------|--------|-------|
| Product upload + feedback | High | Medium | MVP |
| Ranking + home page | High | Medium | MVP |
| Creator dashboard | High | Low | MVP |
| Email notifications | High | Low | Phase 2 |
| Search | High | Medium | Phase 2 |
| AI feedback summary | High | Low (API) | Phase 3 |
| Badges | Medium | Low | Phase 3 |
| Leaderboards | Medium | Low | Phase 3 |
| Featured launch (paid) | High | Low | Phase 4 |
| Pro analytics (paid) | Medium | Medium | Phase 4 |
| Follow system | Medium | Medium | Phase 2 |
| Dark mode | Low | Medium | Phase 2 |
| Collections | Low | Medium | Phase 3 |
| Jobs section | Low | High | Future |
| API | Low | High | Phase 4 |

---

## Metrics to Track per Phase

### MVP success = all of these
- 50 products uploaded (first 2 weeks)
- 20 products with 3+ feedback
- 100 registered users
- 1 product gets 1000 views organically

### Phase 2 success
- 500 products
- 1000 registered users
- 20% of users come back within 7 days (D7 retention)
- Email open rate > 30%

### Phase 3 success
- 2000 products
- 5000 registered users
- AI summaries being viewed (PostHog: summary section scroll rate)
- Creator badge being shared on social (track via UTM)

### Phase 4 success
- First ₹10,000 MRR
- 10+ Featured Launch bookings
- 50+ Pro subscribers

---

*Reference: `bharathunt-mvp.md` for MVP-specific implementation details.*  
*Reference: `bharathunt-website-content.md` for all page copy and SEO.*
