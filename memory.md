# Memory — Layout + Missing Pages

Last updated: 2026-06-29

## What was built

- **Navbar** (`src/components/layout/Navbar.tsx`) — sticky header with logo, links, mobile hamburger menu
- **Footer** (`src/components/layout/Footer.tsx`) — 4-column footer with brand, explore, company, connect links
- **Root layout** updated — Navbar + Footer wrapped around `<main>` in all pages
- **Home page** (`src/app/page.tsx`) — fully rewritten with announcement bar, hero + dual CTAs + social proof, category tabs, trending grid, newly launched grid, "Why BharatHunt?" feature tiles, stats bar
- **Static pages** — `/about`, `/privacy`, `/terms` (route group `(static)`)
- **Profile page** (`/profile/[username]`) — shows profile header + published products grid
- **Category page** (`/category/[slug]`) — products filtered by category slug
- **Edit page** (`/edit/[slug]`) — reuses ProductForm with pre-populated data + PATCH API
- **PATCH `/api/products/[slug]`** — update route for product editing
- **ProductForm** — updated to accept `initialData`, `isEdit`, `productSlug` props
- **`ui-registry.md`** — imprinted Navbar, Footer, HomePage patterns

## Decisions made

- Home page changed from Server Component to Client Component (needs category tab interactivity + API fetching)
- Home page fetches via `/api/products?sort=trending` and `?sort=newest` instead of direct Supabase query
- Category tabs filter the newly launched section via API call (no URL params needed)
- Edit page does a server-side auth check + ownership check, then passes initial data to client ProductForm
- PATCH route re-uses the same Zod schema as POST; slug is regenerated if name changes (with conflict check)

## Problems solved

- `handleLogout` declared but never used in Navbar — removed to fix build error
- PATCH route needed `published_at` in select to check `existing.published_at` — fixed type error

## Current state

- Build passes (21 routes, static + dynamic)
- Only warnings are the known `img` element warnings (acceptable for MVP)
- All missing pages from CONTEXT.md are now created: about, privacy, terms, profile/[username], category/[slug], edit/[slug]
- Home page has all content sections from the spec: announcement bar, hero, social proof, category tabs, trending, newly launched, Why BharatHunt, stats bar

## Next session starts with

- Deploy to Vercel (set env vars)
- Consider adding auth-aware Navbar (login/logout/avatar based on session)
- Update progress-tracker.md to reflect all steps complete

## Open questions

- Auth-aware Navbar state (login/logout buttons) not yet implemented — Navbar is static
- Home page testimonials section from spec not added (waiting on real user data)
- Profile page bio field — the schema has it but it's not used in the form yet
