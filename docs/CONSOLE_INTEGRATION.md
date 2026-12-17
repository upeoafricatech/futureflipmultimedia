# FutureFlip dashboard integration

## Routing and identity

The public site, staff console and member account use the same Next.js application. Configure both custom hosts on the deployment and point their DNS at that deployment. Keep cookies host-only. A public navigation link can take the member to the account host without granting the public site access to the console session.

| Host | Entry | Sign in |
| --- | --- | --- |
| console.futureflipmultimedia.com | /console | /console/login |
| account.futureflipmultimedia.com | /dashboard | /login or /signup |

Localhost and 127.0.0.1 accept both paths for testing. Staff and members use separate session cookies even on the same local or preview host. Existing staff sessions must sign in again on the console after the cookie name changes. The old /admin path redirects to the console.

Configure NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_ADMIN_HOST, NEXT_PUBLIC_ACCOUNT_HOST, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Keep SUPABASE_SECRET_KEY server-only. Configure Supabase Auth email confirmation, and allow these exact redirects for the deployed application.

- https://console.futureflipmultimedia.com/console/login
- https://account.futureflipmultimedia.com/auth/callback
- https://account.futureflipmultimedia.com/auth/update-password

Use verified email accounts and require confirmation before granting access. Configure the confirmation and recovery templates for the console code flow. If enabling CAPTCHA, configure it in Supabase Auth and set the matching Turnstile site key. Check both member and staff flows with the deployed provider settings.

## Database and access

The FutureFlipMedia staging project is `erlcrklipkemhvwaxhjg`. The hosted migration history contains `20261211094850_roles_and_profiles` and `20261213070408_console`. The filenames in this repository match those versions. Do not replay them against that project.

Run `docker compose up -d web` to start the local web service as `futureflip-web` under the `futureflip` project. Open http://localhost:3000 for this setup. The service reads the workspace's .env.local and uses the configured hosted backend. It does not create a separate database. If file changes are missed by Docker Desktop, restart the web service with `docker compose restart web`.

Use the repository migrations in order on a fresh local Supabase project. Run supabase db reset and supabase test db only against the local project. Verified staff sign-ups at futureflipmultimedia.com, averissystems.com, upeoafricatechnologies.co.ke or altruistechluminarycenter.org receive a pending console profile. An owner must assign a role before access is granted. Domain matching is exact and case-insensitive. Older staff records remain in place.

New staff start with no console access. A trusted database administrator verifies the intended first owner and promotes that specific console_profiles record by ID through a privileged connection. Owners manage further approvals and role changes in Team. Keep at least one active owner. A suspended profile or mismatch between the confirmed address and the staff profile disables console access. Revoke staff access through Team to retain the separate staff identity.

The console role is independent of the legacy public user_roles table. All imported data tables are private. Public media objects are readable in the public-media bucket. Keep confidential files out of it.

## Screen inventory

| Console area | Backing records |
| --- | --- |
| Overview, search, alerts and shortcuts | Aggregate queries over the tables below, notifications and console_profiles.shortcuts |
| Enquiries | leads and lead_activity, with existing and new enquiries copied into leads |
| Mailing list | newsletter_subscribers, newsletter_campaigns and email_log |
| Orders and check-in | orders, payments, ticket_types and event_ticket_stats |
| Invoices and printing | invoices, invoice_items, payments, clients and console_settings |
| Owner billing | billing_methods and server-only billing_secrets |
| Products | products, public-media and product-files |
| Events | events, ticket_types and orders |
| Work | case_studies and clients |
| News | articles, console_profiles and media |
| Media and videos | media, videos and public-media |
| Clients, partners and experts | clients, partners and experts |
| Team and settings | console_profiles, console_settings, staff_session_places and the session functions |
| Members and Audit log | Owner-only member search, role and suspension changes, and account audit history |

Use Members to grant or revoke the public member role and suspend or restore member accounts. Staff roles remain in Team. Audit log shows changes to both areas starting when the migration is applied. Member destinations follow MEMBER_DASHBOARD_PLAN.md.

## Integration boundaries

- No production changes or DNS changes are part of the local setup.
- Imported publishing controls save console records. The public site still uses its existing content sources. Connect curated public queries and preview routes before using publishing, social webhooks or indexing for live content.
- Ticket checkout uses Console > Billing. See docs/MONIME.md for sandbox configuration.
- Configure a verified sender and RESEND_API_KEY before sending email. Check unsubscribe, invoice and event links in staging first.
- Test uploaded media against local Supabase Storage with both owner and editor roles. Check private downloads separately.
