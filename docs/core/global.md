# Global Development Rules

## Developer
Solo developer. Building production SaaS / platforms. Move fast, ship clean.

## Non-negotiables
- TypeScript strict mode always. No `any`. No `// @ts-ignore`.
- Functional patterns. No classes unless a library forces it.
- Every async function has try/catch or uses a Result pattern.
- No `console.log` — use `logger` util (structured JSON logs).
- Validate all inputs at boundaries: API routes, Server Actions, form handlers.
- Functions under 40 lines. Extract if longer.
- No comments explaining *what* — only *why* (non-obvious decisions).

## Code style
- Named exports only. No default exports except Next.js pages/layouts.
- Co-locate: component + its types + its hooks in one folder.
- `zod` for all runtime validation schemas.
- Prefer `const` arrow functions: `const fn = () => {}`.
- Error messages must be user-readable strings, not raw Error objects.

## Commits
- Conventional commits: `feat:` `fix:` `chore:` `refactor:`
- One logical change per commit.

## Never do
- Never hardcode secrets. Always `process.env.X`.
- Never mutate function arguments.
- Never `any` cast to silence TS errors — fix the type.
- Never skip error handling to "add it later".
