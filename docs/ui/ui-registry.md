# UI Registry — BharatHunt

## Baseline — Established 2026-06-29

*Audit note: Baseline established from Navbar + Footer + Home page patterns.*

| Property         | Correct class        |
| ---------------- | -------------------- |
| Page max width   | max-w-6xl            |
| Container bg     | bg-porcelain         |
| Text primary     | text-pitch           |
| Text secondary   | text-charcoal        |
| Text muted       | text-charcoal/50-60  |
| Accent           | text-cinnabar / bg-cinnabar |
| Border           | border-ash           |
| Border radius    | rounded / rounded-xl / rounded-2xl |
| Button primary   | bg-cinnabar text-porcelain font-bold text-sm px-5 py-2.5 rounded |
| Button secondary | border border-ash font-semibold text-sm text-charcoal px-5 py-2.5 rounded |
| Section spacing  | pb-12, pb-16, pb-20  |
| Section padding  | px-4                 |

---

### Navbar

File: src/components/layout/Navbar.tsx
Last updated: 2026-06-29

| Property         | Class                      |
| ---------------- | -------------------------- |
| Background       | bg-porcelain/90 backdrop-blur-md |
| Border           | border-b border-ash        |
| Border radius    | none                       |
| Text — logo      | text-lg font-extrabold tracking-tighter text-pitch |
| Text — nav link  | text-sm font-medium text-charcoal hover:text-pitch |
| Text — CTA       | text-sm font-bold text-porcelain |
| Spacing          | h-14, px-4, gap-6          |
| Hover state      | hover:text-pitch transition-colors |
| Shadow           | sticky top-0 z-50          |
| Accent usage     | text-cinnabar on logo dot; bg-cinnabar on CTA button |

**Pattern notes:**
- Navbar is sticky (top-0 z-50) with glass effect (backdrop-blur-md)
- Mobile: hamburger menu with 3 animated bars, opens full-width dropdown
- No auth user state yet — just static nav links
- Logo uses Bharat<span class="text-cinnabar">Hunt</span>. pattern

---

### Footer

File: src/components/layout/Footer.tsx
Last updated: 2026-06-29

| Property         | Class                      |
| ---------------- | -------------------------- |
| Background       | bg-pitch                   |
| Border           | border-t border-ash + border-t border-porcelain/10 |
| Border radius    | none                       |
| Text — primary   | text-porcelain/70          |
| Text — heading   | text-xs font-bold uppercase tracking-wide text-porcelain/40 |
| Text — link      | text-sm hover:text-porcelain transition-colors |
| Text — copyright | text-xs text-porcelain/40  |
| Spacing          | py-10, gap-8, space-y-2    |
| Hover state      | hover:text-porcelain       |
| Shadow           | mt-20                      |
| Accent usage     | text-cinnabar on logo dot  |

**Pattern notes:**
- 4-column grid (2 on mobile) with brand column + 3 link sections
- Logo uses same Bharat<span class="text-cinnabar">Hunt</span>. pattern as Navbar
- Footer is dark (bg-pitch) while rest of site is light (bg-porcelain)
- Links stay muted (text-porcelain/70) until hover

---

### HomePage

File: src/app/page.tsx
Last updated: 2026-06-29

| Property         | Class                      |
| ---------------- | -------------------------- |
| Background       | bg-porcelain               |
| Border           | border-ash                 |
| Border radius    | rounded-xl (cards), rounded-2xl (stats bar), rounded (buttons) |
| Text — h1        | text-4xl md:text-5xl font-extrabold tracking-tighter text-pitch |
| Text — h2        | text-xl font-extrabold tracking-tight text-pitch |
| Text — card body | text-sm text-charcoal/70 line-clamp-2 leading-relaxed |
| Text — badges    | text-xs font-semibold px-2 py-0.5 bg-ash/40 text-charcoal/60 rounded |
| Text — muted     | text-xs text-charcoal/50-60 |
| Accent section   | text-xs font-bold uppercase tracking-wider text-cinnabar |
| Card spacing     | p-4, gap-4                 |
| Card hover       | hover:border-cinnabar/40 transition-colors |
| Section spacing  | pb-12, pb-16, pb-20        |
| Section padding  | px-4                       |

**Pattern notes:**
- Hero: centered with badge (bg-cinnabar/10, border-cinnabar/30, rounded-full), h1, subtitle, dual CTA buttons, social proof line
- Announcement bar: bg-pitch text-porcelain/80 full-width banner
- Category tabs: pills with bg-pitch/text-porcelain for active, bg-ash/30 for inactive
- Product cards: border-ash rounded-xl, hero image (object-cover), name + tagline + category badge + upvote count
- Loading state: animate-pulse skeleton cards
- Empty state: centered text "No products yet"
- "Why BharatHunt?" feature tiles: p-5 border-ash rounded-xl with icon accent box
- Stats bar: p-6 border-ash rounded-2xl bg-ash/10 with 4-column stat grid
