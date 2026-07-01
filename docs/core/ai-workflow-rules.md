# AI Workflow Rules
Version: 1.0
Last updated: 2026-06-28

---

## 1. CONTEXT RULES
- Always read CONTEXT.md, project-context.md, and architecture.md before generating code
- Never make assumptions about technology choices — check tech-stack.md
- If a pattern already exists in the codebase, follow it exactly
- Before adding a new utility/helper, check existing lib/ files
- Check component-registry.md before creating any new component

## 2. CODE QUALITY RULES
- TypeScript strict mode always — no `any` types, no `as Type` casts
- Every function must have explicit return types
- All inputs from users or external sources must be validated (Zod)
- Never use console.log — use `logger` utility from lib/logger
- All async functions must handle errors — never unhandled promise rejections
- Functions longer than 40 lines should be broken into smaller functions
- Maximum file length: 300 lines. Split larger files.
- No duplicate code — extract to shared utility if used 2+ times
- Dead code must be deleted, not commented out
- No comments explaining *what* — only *why* (non-obvious decisions)

## 3. ARCHITECTURE RULES
- API routes: validate (Zod) → auth check → service call → return response
- Services: business logic only, call repositories
- Repositories: database queries only (Supabase client)
- Never bypass the service layer
- Never import from a higher layer
- Every API route must be authenticated unless explicitly marked public
- Database schema changes must come with a migration
- Never mutate objects directly — return new objects
- All DB calls via Supabase client, never raw fetch to Postgres

## 4. API RULES
- Success responses: `{ data: T }` or `{ success: true }`
- Error responses: `{ error: string }` with appropriate HTTP status code
- All list endpoints must be paginated with range() limits
- All write endpoints must validate input with Zod
- Rate limiting on feedback submissions (Postgres-based, 1 per user per product per 24h)
- Never return auth tokens or sensitive fields in responses

## 5. FRONTEND RULES
- Server Components by default — `'use client'` only when necessary (useState, useEffect, browser APIs, event handlers)
- Every component must handle loading, error, and empty states
- No hardcoded strings — use constants
- All images must have alt text
- Forms must show validation errors inline
- Destructive actions require confirmation
- All interactive elements must be keyboard accessible
- Use Supabase server client in Server Components, client client in Client Components

## 6. SECURITY RULES
- Never commit secrets, API keys, or credentials to the repository
- All user-supplied data must be sanitized before rendering
- File uploads must be validated (type: jpg/png/webp, size: <5MB)
- Always use Supabase client (parameterized queries)
- Verify user owns resource before allowing edit/delete
- Admin endpoints must verify admin role server-side
- RLS enabled on all Supabase tables — never use service role key client-side
- Never store sensitive data in localStorage

## 7. DOCUMENTATION RULES
- New functions need JSDoc if their purpose is not immediately obvious
- New API endpoints must be added to docs/reference/api-contracts.md
- New components must be added to docs/reference/component-registry.md
- Architectural decisions must be noted in docs/core/decision-log.md
- Progress tracker must be updated when tasks complete

## 8. TESTING RULES
- New business logic functions require unit tests
- New API endpoints require integration tests
- Bug fixes require a regression test

## 9. NEVER DO THESE
- Never hallucinate library APIs — check existing code or docs
- Never create workarounds for TypeScript errors — fix the actual type issue
- Never ignore linting errors — fix them
- Never skip error handling
- Never generate fake data in production code
- Never implement a feature differently than the established pattern
- Never add a new dependency without noting it in tech-stack.md
- Never delete existing tests
- Never use Supabase Storage — images always through Cloudinary

## 10. WHEN UNSURE
- Ask before implementing if requirements are ambiguous
- Ask before introducing a new pattern or dependency
- Ask before making a breaking change
- Surface alternatives when multiple valid approaches exist
