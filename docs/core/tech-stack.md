# BharatHunt — Tech Stack

## Core
| Tool | Version | Purpose |
|------|---------|---------|
| Next.js | 14.x (App Router) | Framework |
| React | 18.x | UI |
| TypeScript | 5.x strict | Language |
| Tailwind CSS | 3.x | Styling |

## Backend / Data
| Tool | Version | Purpose |
|------|---------|---------|
| Supabase JS | `@supabase/supabase-js` 2.x | DB + Auth + Realtime |
| `@supabase/ssr` | latest | Server Component + cookie auth |
| Postgres | `product_events` table | View counts, rate limiting (no Redis needed for MVP) |
| Cloudinary | `next-cloudinary` + `cloudinary` SDK | Image upload + CDN |

## UI
| Tool | Version | Purpose |
|------|---------|---------|
| Tailwind CSS | 3.x | Utility classes |
| `clsx` + `tailwind-merge` | latest | Conditional classes |
| Radix UI | latest | Accessible primitives (dialogs, dropdowns) |
| Tiptap | 2.x | Rich text editor (product description) |
| `react-hot-toast` | latest | Toast notifications |
| `lucide-react` | latest | Icons |

## Forms + Validation
| Tool | Version | Purpose |
|------|---------|---------|
| React Hook Form | 7.x | Form state |
| Zod | 3.x | Schema validation |
| `@hookform/resolvers` | latest | RHF + Zod bridge |

## Dev + Tooling
| Tool | Version | Purpose |
|------|---------|---------|
| PostHog | `posthog-js` + `posthog-node` | Analytics |
| Resend | `resend` + `@react-email/components` | Email |
| `@vercel/og` | latest | Dynamic OG images |
| ESLint | Next.js config | Linting |
| Prettier | latest | Formatting |

## package.json key scripts
```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "type-check": "tsc --noEmit",
  "format": "prettier --write ."
}
```

## tsconfig.json essentials
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Tailwind config additions
```js
// Custom brand colors
colors: {
  brand: {
    red: '#ff312e',      // Cinnabar — primary CTA, logo dot
    black: '#000103',    // Pitch — text, dark bg
    white: '#fffffb',    // Porcelain — canvas bg
    charcoal: '#515052', // secondary text
    ash: '#e8e8e8',      // borders
  }
}
```

## Environment variables
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=          # server only, never expose client-side

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

RESEND_API_KEY=

NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

NEXT_PUBLIC_APP_URL=https://bharathunt.org
CRON_SECRET=                        # validates Vercel cron requests
```
