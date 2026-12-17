# FutureFlip PWA

Next.js 16 App Router application with strict TypeScript, Tailwind CSS v4 and Supabase. The public site, member dashboard and staff console share one codebase.

## Local development

Use Node.js 24 and pnpm 10.12.2. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
```

Create `.env.local` using [.env.example](.env.example) as a reference. Set the public site URL, Supabase URL and publishable key for a development project. Omit unused optional variables. Keep server credentials outside version control.

```sh
pnpm dev
```

Alternatively, run `docker compose up` to start the development web container. Both options use port 3000. The Compose file does not start a database.

| Local route | Purpose |
| --- | --- |
| [Public site](http://localhost:3000/) | Public pages |
| [Member dashboard](http://localhost:3000/dashboard) | Member sign-in and account |
| [Staff console](http://localhost:3000/console/login) | Staff sign-in |

## Project structure

| Path | Contents |
| --- | --- |
| `src/app` | Routes, server actions and webhook handlers |
| `src/components` | Shared UI and page components |
| `src/lib` | Data access, validation and integrations |
| `src/proxy.ts` | Host routing and session handling |
| `supabase/migrations` | Ordered database changes and access policies |
| `supabase/tests` | Database regression tests |

## Verification

Run `pnpm check` before pushing. This runs ESLint, TypeScript, Vitest and the Next.js build. Individual commands are `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.

Database tests run separately. With Docker and the Supabase CLI installed, initialise a local Supabase project if needed and run `supabase start`. Use the commands below only with a disposable local database. Reset recreates its contents from the migrations.

```sh
supabase db reset
supabase test db
```

Add migrations for schema changes. Include access policies and tests for new tables. Leave applied migrations unchanged.

## Deployment

See the [Vercel release checklist](docs/VERCEL.md) for environment separation, DNS, authentication, Cloudflare and rollout checks.

Run the Next.js server with Node.js 24. Set the public variables before building, then provide server secrets through the runtime environment. Only values intended for browsers may use the `NEXT_PUBLIC_` prefix.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

For a VPS, route the site, account and console hosts to the same Node.js service through an HTTPS reverse proxy. Preserve the request host and forwarded protocol. Configure the authentication redirect allowlist for each environment. Use compose.yaml for development and [the VPS runbook](docs/VPS.md) for the standalone web server and reminder scheduler.

Moving the web server to a VPS does not move the database, authentication or storage. Keep the existing backend endpoints until replacement services and data have been verified. Preserve the billing encryption key or re-enter encrypted credentials after key rotation.

## Payment configuration

See [Monime configuration and tests](docs/MONIME.md) for environment variables, webhook registration and sandbox verification. Checkout defaults to sandbox mode. Never use live credentials in local development or staging.

See [Orange Money merchant onboarding](docs/ORANGE-MONEY.md) for direct Sierra Leone Web Payment setup, callback URLs and ticket inventory rules. Direct checkout stays disabled until configured and enabled in Billing.
