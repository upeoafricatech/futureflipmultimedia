# FutureFlip on a VPS

This setup moves the Node web service and its reminder loop. Supabase still handles Postgres, Auth and Storage. Keep the existing backend and billing encryption material. The development stack uses compose.yaml. The production stack uses compose.vps.yaml and a separate project name. Never merge those two files.

## Prepare a release

Use a Linux host with current Docker Engine and Compose v2 or newer. Keep the checkout and environment file outside the public web root. Populate .env.vps from .env.example with permissions 0600. Use a clean shell without exported overrides. Set FUTUREFLIP_TAG to the Git SHA or another unique tag. Set FUTUREFLIP_PORT to an available loopback port if 3000 is taken.

- Set NEXT_PUBLIC_SITE_URL to the HTTPS site origin. Set NEXT_PUBLIC_ADMIN_HOST and NEXT_PUBLIC_ACCOUNT_HOST to bare hostnames. Supply the matching Supabase project URL, publishable key, Turnstile site key and Google feature flag. Rebuild whenever public values change. Never put a server key in a public variable or Docker build argument.
- Supply the matching SUPABASE_SECRET_KEY, TURNSTILE_SECRET_KEY and TURNSTILE_HOSTNAMES. Check auth callback URLs and allowed origins for all three hosts. Keep VERCEL and VERCEL_ENV unset.
- Set REMINDER_SECRET to at least 32 cryptographically random characters. Keep one stable VAPID pair per environment. Set RESEND_API_KEY and RESEND_FROM for a verified sender. Follow [reminder setup](MEMBER_OPPORTUNITIES.md). Do not copy test keys, a local mail sink or simulated endpoints into production.
- Verify Daily, media, private storage, mail, payment mode and any other enabled integrations separately. Validate database migrations and backups before promotion.

Build from a clean checkout. Use the same environment file for interpolation and web runtime. If moving it outside the checkout, export FUTUREFLIP_ENV_FILE with its absolute path and use that path for --env-file too. Never share expanded Compose configuration or container inspection output.

```sh
docker compose --env-file .env.vps -f compose.vps.yaml config --quiet
docker compose --env-file .env.vps -f compose.vps.yaml build --pull web
docker compose --env-file .env.vps -f compose.vps.yaml up -d --no-build --wait web
```

## Verify and cut over

Bind the TLS reverse proxy to the public interface and keep the application port on loopback. Preserve Host, set X-Forwarded-Proto and overwrite untrusted forwarding headers. Preserve request bodies for signed webhooks. Disable shared caching for private routes and block public access to /api/reminders. Only the internal worker needs that route. Set proxy upload limits and timeouts for the largest supported uploads and streams. Restrict SSH, allow HTTPS, configure certificate renewal and check firewall rules externally.

On an isolated stack, check the container from the repository root with `docker compose --env-file .env.vps -f compose.vps.yaml exec -T web node --input-type=module < scripts/check-vps.mjs` in a POSIX shell. This checks non-root execution, cache access, font availability, static and dynamic assets and rejection of unauthenticated reminder requests.

Before switching DNS, test each host with a local resolver override. Verify public pages and images, member and staff login separation, session renewal, uploads, downloads, email links, PWA installation and a test push. Check the console and dashboard redirects use the expected HTTPS hosts. For the local-only route suite set FUTUREFLIP_PORT=3248 before starting the test stack and run node scripts/check-private-routes.mjs from the checkout.

Stop the previous scheduler before starting one reminder worker. The worker polls after each minute of idle time. Web health checks the local service worker asset. Reminder health tracks successful authenticated polls, including the database claim. Neither proves external provider delivery. Alert on unhealthy status, failed batches, errors, disk space and certificate expiry. Docker restart policies handle exited processes. Investigate unhealthy processes that are still running.

```sh
docker compose --env-file .env.vps -f compose.vps.yaml up -d --no-build --wait
docker compose --env-file .env.vps -f compose.vps.yaml ps
docker compose --env-file .env.vps -f compose.vps.yaml logs --tail 20 reminders
```

Retain the previous deployment, image tag and matching private configuration. Keep off-host backups and test restoration. On rollback stop the new scheduler, restore the previous routing and restart only the previous scheduler. Confirm schema compatibility before rolling back web code. Do not reset the production database.
