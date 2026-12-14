# Vercel release checklist

## Preview-only release

Automatic Vercel Git deployments from `main` are disabled in `vercel.json` while staging is under review. GitHub Actions still runs CI. Use a linked project with Vercel Authentication protecting all Preview URLs and deploy explicitly with `vercel deploy --target=preview`. Verify a signed-out browser is challenged before sharing a link. Keep the production domains unassigned during preview testing. Remove the `main` override only when production deployment is approved.

Use Preview-scoped variables with the staging project. Configure the exact preview hostname for Turnstile, Supabase callback redirects and the widget. Keep the service secret and Turnstile secret in sensitive variables. Local form testing now also requires the staging service secret in the ignored `.env.local`.

Use a separate production Supabase project and separate Production and Preview variables. Preview builds should use staging data, test payment credentials and isolated auth redirects. Never point a pull request at production data.

## Environment import

The local file `env.vercel` is excluded from Git. Complete the three blank public values in a local editor. Import the file for Production only. The commented secrets are deliberately excluded from import. Add them separately with [Sensitive enabled](https://vercel.com/docs/environment-variables/sensitive-environment-variables). Public values are compiled into the browser bundle. Redeploy after changing them.

| Variable | Treatment |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | https://www.futureflipmultimedia.com |
| NEXT_PUBLIC_ADMIN_HOST | console.futureflipmultimedia.com |
| NEXT_PUBLIC_ACCOUNT_HOST | account.futureflipmultimedia.com |
| NEXT_PUBLIC_SUPABASE_URL | Public HTTPS production project origin with no trailing slash |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Public key from the same project |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Public site key from the production Turnstile widget |
| NEXT_PUBLIC_GOOGLE_SIGN_IN | Defaults to disabled. Set to `true` to enable member Google sign-up and sign-in once approved and the OAuth redirects are verified. |
| TURNSTILE_HOSTNAMES | Comma-separated local or production hosts. Preview uses the exact VERCEL_URL automatically. Register the new hostname in Cloudflare after each Preview deployment. |
| SUPABASE_SECRET_KEY | Sensitive. Required server key from the same project |
| TURNSTILE_SECRET_KEY | Sensitive. Required matching Turnstile secret |
| RESEND_FROM / RESEND_API_KEY | Use FutureFlip Multimedia <no-reply@futureflipmultimedia.com> and a Sensitive sending key. Saved inquiries go to info@futureflipmultimedia.com |
| SOCIAL_PUBLISH_WEBHOOK_URL | Sensitive, only if enabled |
| INDEXNOW_KEY | Optional. Published by design at /indexnow-key.txt |
| MONIME_ACCOUNT_ORIGIN / MONIME_MODE | Ordinary. Keep checkout disabled at launch until [sandbox tests](MONIME.md) pass |
| MONIME_ACCESS_TOKEN / MONIME_WEBHOOK_SECRET | Sensitive if using environment credentials instead of Billing |
| MONIME_SPACE_ID | Server-side identifier for the same environment |

## Database and auth

- Back up any existing data. Review migrations and run the database regression suite on a disposable local database. Never run a database reset on a shared project.
- Apply migrations in order on the target project. Coordinate the verified forms migration with the app release and server key. Older clients can no longer call the protected write functions directly. The deployment needs the new RPCs. A rollback must account for both the application and these permissions.
- Confirm RLS, public-media bucket policies, backups and owner provisioning. Copy approved public content and media separately. Exclude demo events, test accounts and test payments.
- Set the Supabase Auth site URL to https://account.futureflipmultimedia.com. Allow the exact member callback and password recovery URLs under /auth/callback and /auth/update-password, including required callback query strings. Allow https://console.futureflipmultimedia.com/console/login for staff. Configure a verified custom SMTP sender and test confirmation and recovery delivery.
- Configure [Supabase Auth CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) for Turnstile with the matching secret. Supabase verifies password auth tokens. The application verifies the other protected submissions using [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Tokens cannot be verified twice.
- Create a managed Turnstile widget for www, account and console. Use a separate widget for staging. Never use Cloudflare test keys in Production. Test signup, recovery, staff sign-in, guest forms, member subscriptions, registration, voting and checkout. Internal staff editors rely on the authenticated role and session. Do not challenge signed payment webhooks, unsubscribe callbacks, search or read-only navigation.
- Configure distributed request limits in the deployment firewall. The in-process limiter is per instance. Review platform logs, function duration, region near the database, caching and spend alerts.

## Routing and release

1. Choose the Next.js preset, Node 24 and the locked pnpm version. Use the framework defaults for build and output. The local Docker configuration is for development.
2. Connect www, account, console and apex. Follow the DNS records shown by Vercel and confirm HTTPS certificates. Redirect the apex to www while preserving paths and query strings.
3. Protect Preview deployments. Check the account and console hosts for noindex responses, redirects, callback allowlists, cookies and access boundaries. Confirm ordinary members cannot load admin routes.
4. Verify the production sitemap, robots file, structured data, social previews, PWA install and critical forms on real devices. Submit https://www.futureflipmultimedia.com/sitemap.xml in Google Search Console and Bing Webmaster Tools. The LLM discovery files are informational.
5. Test a preview before merging to main. Once Git integration is enabled, treat merges to the production branch as releases. Monitor errors, performance and form delivery after promotion.

References include the [Vercel production checklist](https://vercel.com/docs/production-checklist) and [Supabase production checklist](https://supabase.com/docs/guides/deployment/going-into-prod).

## Private access release checks

- Apply the staff approval migration before opening registration. Review every existing Team entry since earlier registrations received editor access automatically. Set unapproved accounts to No access. Keep at least one verified owner.
- On a fresh project, register the first owner through console signup, confirm the email and have a trusted database administrator verify the identity and assign the owner role. All subsequent console registrations require approval under Team. Member signup never assigns a staff role.
- Require MFA for privileged operators, including the hosting and database projects. Confirm enforcement on the application separately. Rotate any reused or shared credentials and revoke old sessions before cutover.
- Run a local production build with staging credentials and production-style routing (VERCEL_ENV unset). Start Next on 127.0.0.1 port 3248 and run `node scripts/check-private-routes.mjs`. The script only contacts loopback. Verify equivalent response headers in protected preview, including redirects and exports. Never cache authenticated HTML, React payloads or API responses at the CDN.
- Allow crawlers to see noindex on public sign-in pages and redirects. Anonymous visitors must never receive console data. Verify indexing status separately in Search Console and request removal of any historic private URLs. Check staff approval, suspension, two-member ticket isolation and failed payment handling with synthetic data.
