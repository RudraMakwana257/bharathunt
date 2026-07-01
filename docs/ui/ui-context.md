# UI Context — BharatHunt

## Design System
- shadcn/ui primitives (Radix-based)
- Tailwind CSS for styling
- Brand colors from tech-stack.md

## Brand Colors
| Token | Hex | Usage |
|-------|-----|-------|
| brand-red | #ff312e | Primary CTA, logo dot, destructive actions |
| brand-black | #000103 | Text, dark backgrounds |
| brand-white | #fffffb | Canvas background |
| brand-charcoal | #515052 | Secondary text, muted elements |
| brand-ash | #e8e8e8 | Borders, dividers, disabled states |

## Typography
- Font: Geist (via geist npm package, GeistSans + GeistMono)
- Heading sizes: 3xl (hero), 2xl (section headers), xl (card titles)
- Body: text-base (16px), text-sm (14px) for secondary
- Tagline: text-lg on product cards

## Spacing
- Page max-width: 7xl (1280px)
- Section padding: py-12
- Card grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Card padding: p-4 or p-6

## Component Patterns

### ProductCard
- Thumbnail hero image (aspect-video, rounded-lg)
- Product name + tagline (truncated to 2 lines)
- Creator avatar + name (small)
- Pricing badge (top-right corner)
- Stats row: upvote count, view count, feedback count
- "New" badge if published < 48h ago

### ProductPage
- Hero image (full width, aspect-video)
- Product name (h1)
- Creator info bar (avatar + name + published date)
- Stats bar (views, upvotes, comments, bookmarks, shares)
- Action buttons (Upvote, Bookmark, Share, Report)
- Description section
- Screenshots gallery
- Pricing section with badge + amount
- Tags as pills
- Links section (Website, GitHub icons)
- Feedback section
- Comments section
- Related products (4 cards, same category)

### Navbar
- Logo (left): BharatHunt with red logo dot
- Navigation: Home, Categories (dropdown), Submit (CTA button)
- Auth state: Login button | User avatar dropdown (Dashboard, Profile, Logout)

### Dashboard
- Left sidebar nav (desktop) / top tabs (mobile)
- Sections: Overview, Products, Feedback, Notifications
- Stats cards row (4 cards)
- Products table (name, status, stats, actions)
- Notification bell in top bar (with unread badge)

## States
- Loading: Skeleton components matching content layout
- Empty: Illustration + heading + subheading + CTA button
- Error: Error message + retry button
- Edge: Network-offline toast (react-hot-toast)

## Responsive Breakpoints
- Mobile: < 640px (single column, hamburger nav)
- Tablet: 640px - 1024px (2 column grid)
- Desktop: > 1024px (3 column grid, full nav)

## Animation Principles
- Subtle transitions only (hover scale, fade in)
- No decorative animations
- Toast appears top-right, auto-dismisses in 4s
- Loading skeletons pulse gently
