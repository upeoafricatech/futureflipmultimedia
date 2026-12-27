# Shared checkout with Monime

Use a separate Supabase project and Monime test Space for staging. Never paste keys into chat, a ticket, or source control.

[Sign in or create a Monime account](https://auth.monime.io/) and create a test Space.

## Guest tickets and voting

Monime checkout supports paid SLE tickets and votes for members, browser guests and email-verified guests. Classes require a member with a reserved place. Billing controls all paid ticket tiers, including existing events. Enabled offline options remain available alongside Monime. Paid SLE ballots and enrolments offer hosted checkout when the owner enables the gateway. Other currencies retain manual reference options. Guest returns use NEXT_PUBLIC_SITE_URL and member returns use MONIME_ACCOUNT_ORIGIN. Both must be trusted HTTPS origins where the corresponding session is available.

The server snapshots the product price and binds each attempt to one Monime session. A browser return never proves payment. A signed webhook or an owner-scoped status check retrieves the canonical session before fulfilment. Returning buyers can resume under My payments or Guest orders. If session creation fails before a redirect is bound, the buyer can retry the same order or abandon it. Once bound, only provider confirmation can release the order.

A completed payment for a closed round, cancelled event or unavailable class goes to Finance → Payments → Flagged only for reconciliation. Contact the buyer before making any adjustment. No automatic refund is issued. A late vote stays outside the tally. The first completed transition attempts one transactional email when the buyer has a delivery address. Automatic email redelivery is not included.

Guest access uses the public site at `/guest`. Configure `NEXT_PUBLIC_SITE_URL` for the public origin, the existing Supabase and Turnstile settings, and `RESEND_API_KEY` and `RESEND_FROM` for transactional mail. For optional email recovery the guest code expires in ten minutes. Each challenge allows five attempts. A verified session lasts an hour and can be ended from the page. Email recovery requires access to the same mailbox. Guest records stay separate from member history.

Apply `20261227000000_browser_guests_and_group_passes.sql` before releasing the matching web code. The default guest path needs no inbox. A host-only HttpOnly cookie grants access for up to 365 days. Clearing it, switching browsers or losing the device removes that access. The server stores only the session digest. Browser guests use a reserved `@guest.invalid` identifier internally. Never send mail to it or treat it as a recovery address. A browser session cannot establish one person per free vote.

A real order holds 1–20 places up to remaining stock. Each buyer can hold one active order per event and tier. The whole group uses one pass at one check-in. The unit price comes from the event and the order total is used for settlement, review and refunds. Demo tickets remain individual previews.

### Staging checks

- Choose Continue without email, buy a group pass and check the total before paying. Return in the same browser to download it. Check stock, the number admitted, and that a second browser cannot access the order.
- Submit two paid votes with separate confirmed payments. Verify replaying either callback adds no votes. Try a second free vote in the same session and verify it is blocked.

1. Use a test inbox. Choose a demo VIP tier, verify the code, confirm the holder, review and simulate payment. Check the ticket email opens the matching receipt after verification. Confirm the demo consumes no inventory and cannot be checked in.
2. End the session and return via Events or Vote. Verify the same email to retrieve history. Try a different verified mailbox and confirm it cannot see the first guest’s orders. Test resending an issued ticket link.
3. Use a free tier and check in its ticket once. Submit a paid ticket reference and verify no usable ticket appears until staff approval. Reject a reference and retry with a corrected one.
4. Choose an artist in an open test round. Check free votes count immediately, paid votes wait for review and a rejected reference can be corrected for the same artist. Verify that a member with the same email cannot vote again in that round.
5. Check delivery in the test inbox and Resend. A saved order or vote remains accessible via guest recovery if a receipt email fails. Review notices are sent once by the console action and have no automatic retry queue.

## Sandbox setup

Use an empty isolated project with synthetic data and an email sink. Set the PostgreSQL setting futureflip.isolated_sandbox to on for the test API database connections and reconnect them. The default is off. Never enable it on a production project. The service-only hosted_enabled function must return true for sandbox and false for live in the isolated project. Test votes and enrolments exercise actual fulfilment in this database. Test tickets remain previews.

1. Set the server-only variables in the staging deployment or the ignored local .env.local file. SUPABASE_SECRET_KEY is the secret key for the same project as NEXT_PUBLIC_SUPABASE_URL. Set MONIME_MODE to sandbox and MONIME_ACCOUNT_ORIGIN to the public HTTPS account site without a path. For a staging subdomain also set NEXT_PUBLIC_ACCOUNT_HOST to that hostname. Restart the app after changing server settings.
2. Sign in as owner and open Finance → Billing → Sandbox. Copy the displayed URL into the Monime test Space. Its path is /api/webhooks/monime/sandbox. Use API release caph.2025-08-23, HMAC-SHA256, and these event subscriptions.
   - checkout_session.completed
   - checkout_session.cancelled
   - checkout_session.expired
3. Paste the Space ID, a test access token with checkout session create and read permissions, and the webhook signing secret into Billing. Enable sandbox checkout and save. The server derives the encryption key from SUPABASE_SECRET_KEY. Back up the provider credentials securely and plan to re-enter them if the Supabase secret changes. An alternative is to supply MONIME_SPACE_ID, MONIME_ACCESS_TOKEN and MONIME_WEBHOOK_SECRET on the server and enable the matching environment in Billing. Saved credentials take precedence.
4. On a separate staging event, select Monime under Tickets and add a paid tier. The original demo event always stays read-only. When the organiser selects Monime it takes precedence over manual methods. Leave it unchecked only for a manual-only event. Paid SLE votes and class places require an available gateway. Checkout requests omit paymentOptions so FutureFlip does not impose a wallet list. The wallets available on hosted checkout depend on the Monime merchant account.

## Acceptance checks

Run supabase/tests/shared_checkout.test.sql and supabase/tests/monime.test.sql in a disposable database. Exercise both guest and member tickets and voting on mobile and desktop. Test registration, paid class access and read-only guest rejection. Check session replays, mismatched amounts, cancelled or expired sessions and a payment received after voting closes. Confirm only one confirmation email per successful payment. Test the real provider in staging before enabling live checkout.

- Start checkout signed in. Check the amount in SLE, approve a simulated payment and verify a single preview receipt in My tickets. No sandbox ticket can be used at the door.
- Repeat while closing the tab before returning. Confirm that the webhook succeeds and the ticket appears on reopening My tickets. Redeliver the same event and verify that no second ticket appears.
- Cancel or expire a session. Confirm that the hold releases after provider confirmation. An unpaid return URL cannot issue a ticket.
- Test member sign-in, a free tier, duplicate clicks, another member's account and mobile download. Check the event attendee list for the matching session ID.
- Resolve pending sessions before changing credentials. If a notification fails, check delivery history in Monime and retry it after resolving the cause. The member status page also retrieves the session. A cancelled or unpublished event with an incoming payment needs staff review before any refund or admission decision.

## Owner checks and recovery

- In Finance → Billing, select the matching environment and test the connection. This reads checkout sessions without starting a payment. Check the webhook URL separately. A successful API test does not verify delivery.
- In Finance → Payments, open Monime sessions or Webhooks. Search by reference or session ID. Webhook history starts with signed deliveries received after monitoring is installed. Redeliveries can refer to the same payment.
- For a pending session, choose **Check payment status**. This retrieves the original checkout and runs normal fulfilment checks. Investigate exceptions against the provider record before taking further action. Never start another charge to resolve a missing callback.
- Open the transaction to resend a paid or refunded PDF to the saved address. Allow one minute between requests. Email acceptance confirms handoff to the mail service. Check delivery separately if the customer still needs help.
- The audit log records owner actions and their outcomes. Keep sandbox and live investigations separate.

## Live rollout

Only after sandbox acceptance, configure the separate live Space, token and secret with the /api/webhooks/monime/live endpoint on the live account host. The Live tab stores credentials independently. The database selects live or isolated sandbox checkout. The matching Billing switch, readable credentials and an HTTPS return origin are required. MONIME_MODE is a diagnostics default only. When MONIME_ACCOUNT_ORIGIN is empty, the server uses HTTPS with NEXT_PUBLIC_ACCOUNT_HOST. Guest returns require an HTTPS NEXT_PUBLIC_SITE_URL. Disabling checkout stops new sessions while verified callbacks for existing payments can still settle. Never use production credentials in staging.

[Monime checkout](https://docs.monime.io/docs/developer-resources/guides/checkout-session/overview) · [Webhook setup](https://docs.monime.io/docs/developer-resources/guides/webhook/getting-started)
