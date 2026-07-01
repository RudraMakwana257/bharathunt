# BharatHunt — Code Standards

## File naming
```
components/     PascalCase.tsx          ProductCard.tsx
hooks/          camelCase.ts            useProductRank.ts
utils/          camelCase.ts            formatScore.ts
types/          camelCase.ts            product.types.ts
api routes/     route.ts                app/api/products/route.ts
pages/          page.tsx                app/products/[slug]/page.tsx
```

## Component pattern
```tsx
// Named export always
// Props interface above component
// No default props — use optional with defaults in destructure

interface ProductCardProps {
  product: Product
  showRank?: boolean
}

export const ProductCard = ({ product, showRank = false }: ProductCardProps) => {
  return (...)
}
```

## Server vs Client components
```tsx
// Default: Server Component (no directive needed)
// Add 'use client' ONLY when you need:
//   - useState, useEffect, useRef
//   - Browser APIs
//   - Event handlers that need JS

'use client'  // ← only when necessary
```

## Supabase usage
```ts
// Server Component / Server Action / API Route:
import { createClient } from '@/lib/supabase/server'
const supabase = createClient()

// Client Component:
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// NEVER use service role key in client components
// NEVER do direct DB queries without RLS (always use user client)
```

## API routes pattern
```ts
// app/api/[resource]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

const BodySchema = z.object({
  productId: z.string().uuid(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = BodySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ... logic

    return NextResponse.json({ success: true })
  } catch (err) {
    logger.error('POST /api/resource failed', { err })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
```

## Server Actions pattern
```ts
'use server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

const Schema = z.object({ ... })

export async function submitFeedback(formData: FormData) {
  const parsed = Schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: 'Invalid input' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Must be logged in' }

  const { error } = await supabase.from('feedback').insert({ ... })
  if (error) return { error: 'Failed to submit' }

  revalidatePath(`/products/${slug}`)
  return { success: true }
}
```

## Tailwind class ordering
```
1. Layout (flex, grid, block)
2. Sizing (w-, h-, max-w-)
3. Spacing (p-, m-, gap-)
4. Colors (bg-, text-, border-)
5. Typography (text-sm, font-)
6. Interactivity (hover:, focus:)
7. Responsive (sm:, md:, lg:)
```

## Zod schema location
- Shared schemas → `/lib/validations/[resource].schema.ts`
- Route-specific → co-locate in the route file
- Always `z.object({ ... }).strict()` for API inputs

## Error handling
```ts
// Use Result pattern for complex flows
type Result<T> = { data: T; error: null } | { data: null; error: string }

// Simple async: always destructure Supabase response
const { data, error } = await supabase.from('products').select('*')
if (error) {
  logger.error('fetch products failed', { error })
  return { error: 'Could not load products' }
}
```

## PostHog events naming
```ts
// Format: object_action (snake_case)
posthog.capture('product_viewed', { product_id, category })
posthog.capture('feedback_submitted', { product_id, rating })
posthog.capture('product_upvoted', { product_id })
posthog.capture('product_shared', { product_id, method: 'copy_link' })
posthog.capture('product_submitted', { category, has_video: boolean })
```

## DO NOT
- Do not use `any` — use `unknown` and narrow
- Do not use `as Type` casts — fix the type upstream
- Do not `fetch()` Supabase REST API directly — use the client
- Do not store sensitive data in localStorage
- Do not render raw HTML from DB (`dangerouslySetInnerHTML`) without sanitization
