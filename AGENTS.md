# FutureFlip PWA

Read `docs/PRD.md` before any change. It is the product source of truth.
Read `docs/DESIGN.md` before any UI/UX, motion or creative work. It is permanent.

Stack: Next.js 16 App Router, TypeScript strict, Tailwind v4,
shadcn/ui, Supabase (@supabase/ssr), pnpm, Node 24.

Commands
- pnpm dev
- pnpm check   (lint, typecheck, unit tests, build)
- supabase db reset && supabase test db

Rules
- Server Components by default; Server Actions for changes.
- Use proxy.ts, not middleware.ts.
- Every new table: migration, RLS, policies and tests together.
- Publishable key in the browser; secret key only in server-only files.
- Never edit an applied migration; add a new one.
- Validate all input with Zod and check the role in every action.
- Colours and fonts come from design tokens only.
- No invented facts, prices or dates; use "To be announced".
- No new dependency or host-specific service without asking.
- Never commit secrets. Never run commands against production.
- Public auth is for members; staff console lives on `console.futureflipmultimedia.com`.
- Follow `.cursor/rules/entertainment-ui.mdc` for all frontend work.

## Release responsibilities

- The user handles production deployments, promotions, environment variables, domains, and production database changes. Do not trigger a production release or change deployment settings.
- After pushing an authorized commit, monitor the GitHub CI/CD checks for that exact commit until they finish. Fix failures within scope, rerun the checks, and report the commit, run link, and final status. Stop at CI/CD verification and leave the production rollout to the user.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
