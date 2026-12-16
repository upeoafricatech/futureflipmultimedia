# Certificates, reminders and auditions

Apply the member_opportunities migration before enabling these routes. Run the corresponding Supabase tests on an isolated database.

## Certificates

The learning record's earned date unlocks review under Learning → Certificates. An owner or editor can issue once or permanently revoke. Members download the PDF on demand. A public lookup at /verify/{code} returns only the initial, course and issue date for a current certificate on a confirmed enrolment. Treat the URL as shareable. Previously downloaded files cannot be recalled.

## Schedule delivery

The in-app inbox works independently. Use a private REMINDER_SECRET of at least 32 random characters and the existing SUPABASE_SECRET_KEY. Email uses RESEND_API_KEY and the existing verified sender. Push requires a P-256 VAPID key pair, with the uncompressed 65-byte public point and 32-byte private scalar encoded in unpadded base64url as VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY. Keep the private key and worker token server-side.

Set REMINDER_ORIGIN to the trusted site origin in the scheduler environment. Run `node scripts/reminders.mjs` once per minute or `node scripts/reminders.mjs --watch` on an existing always-on worker. For a managed scheduler, run an authenticated POST to /api/reminders every minute on the same origin using an external scheduler with the Authorization header set to Bearer followed by a space and REMINDER_SECRET. No scheduler is installed automatically. Generate a key pair locally with `pnpm exec web-push generate-vapid-keys` and store both values in the environment. The response includes processed and failed counts. A batch claims up to 30 due destinations. Failed jobs retry after five minutes, at most three attempts and never past the start time. Use additional calls for larger batches. Watch for 502 and 503 responses. Keep headers out of logs.

Members opt in from Profile → Preferences and choose times in My schedule. Marketing subscriptions are separate. Device alerts contain no personal details and open the authenticated schedule. Test with an HTTPS origin, a supported browser and a private test mailbox before enabling production delivery.

## Auditions

Under Programmes → Auditions, publish one call per published season with eligibility, a brief and a GMT deadline. Members can submit one YouTube link and withdraw before a decision. Staff shortlist, invite with a time and instructions, then select or decline. Invitations and decisions appear in My auditions. Selection opens the existing contestant editor with a stage name. Private audition videos stay out of public profiles. Confirm consent and complete the portrait and public details before publishing.
