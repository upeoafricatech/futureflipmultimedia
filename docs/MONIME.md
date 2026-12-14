# Event payments with Monime

Use a separate Supabase project and Monime test Space for staging. Never paste keys into chat, a ticket, or source control.

[Sign in or create a Monime account](https://auth.monime.io/) and create a test Space.

## Guest tickets and voting

Hosted Monime checkout currently requires a member. Guests can claim free tickets, use the demo, or submit a reference for any enabled manual payment method. A paid event with only Monime enabled has no guest payment method until the hosted payment integration supports guests.

Guest access uses the public site at `/guest`. Configure `NEXT_PUBLIC_SITE_URL` for the public origin, the existing Supabase and Turnstile settings, and `RESEND_API_KEY` and `RESEND_FROM` for transactional mail. The guest code expires in ten minutes. Each challenge allows five attempts. A verified session lasts an hour and can be ended from the page. Recovery requires access to the same mailbox. Guest records stay separate from member history.

### Staging checks

1. Use a test inbox. Choose a demo VIP tier, verify the code, confirm the holder, review and simulate payment. Check the ticket email opens the matching receipt after verification. Confirm the demo consumes no inventory and cannot be checked in.
2. End the session and return via Events or Vote. Verify the same email to retrieve history. Try a different verified mailbox and confirm it cannot see the first guest’s orders. Test resending an issued ticket link.
3. Use a free tier and check in its ticket once. Submit a paid ticket reference and verify no usable ticket appears until staff approval. Reject a reference and retry with a corrected one.
4. Choose an artist in an open test round. Check free votes count immediately, paid votes wait for review and a rejected reference can be corrected for the same artist. Verify that a member with the same email cannot vote again in that round.
5. Check delivery in the test inbox and Resend. A saved order or vote remains accessible via guest recovery if a receipt email fails. Review notices are sent once by the console action and have no automatic retry queue.

## Sandbox setup

1. Set the server-only variables in the staging deployment or the ignored local .env.local file. SUPABASE_SECRET_KEY is the secret key for the same project as NEXT_PUBLIC_SUPABASE_URL. Set MONIME_MODE to sandbox and MONIME_ACCOUNT_ORIGIN to the public HTTPS account site without a path. For a staging subdomain also set NEXT_PUBLIC_ACCOUNT_HOST to that hostname. Restart the app after changing server settings.
2. Sign in as owner and open Finance → Billing → Sandbox. Copy the displayed URL into the Monime test Space. Its path is /api/webhooks/monime/sandbox. Use API release caph.2025-08-23, HMAC-SHA256, and these event subscriptions.
   - checkout_session.completed
   - checkout_session.cancelled
   - checkout_session.expired
3. Paste the Space ID, a test access token with checkout session create and read permissions, and the webhook signing secret into Billing. Enable sandbox checkout and save. The server derives the encryption key from SUPABASE_SECRET_KEY. Back up the provider credentials securely and plan to re-enter them if the Supabase secret changes. An alternative is to supply MONIME_SPACE_ID, MONIME_ACCESS_TOKEN and MONIME_WEBHOOK_SECRET on the server and enable the matching environment in Billing. Saved credentials take precedence.
4. On a separate staging event, select Monime under Tickets and add a paid tier. The original demo event always stays read-only. For automatic confirmation only, leave the manual payment methods unchecked. Orange Money and Afrimoney checkboxes are manual reference methods. The wallets available on hosted checkout depend on the Monime merchant account.

## Acceptance checks

- Start checkout signed in. Check the amount in SLE, approve a simulated payment and verify a single preview receipt in My tickets. No sandbox ticket can be used at the door.
- Repeat while closing the tab before returning. Confirm that the webhook succeeds and the ticket appears on reopening My tickets. Redeliver the same event and verify that no second ticket appears.
- Cancel or expire a session. Confirm that the hold releases after provider confirmation. An unpaid return URL cannot issue a ticket.
- Test member sign-in, a free tier, duplicate clicks, another member's account and mobile download. Check the event attendee list for the matching session ID.
- Resolve pending sessions before changing credentials. If a notification fails, check delivery history in Monime and retry it after resolving the cause. The member status page also retrieves the session. A cancelled or unpublished event with an incoming payment needs staff review before any refund or admission decision.

## Live rollout

Only after sandbox acceptance, configure the separate live Space, token and secret with the /api/webhooks/monime/live endpoint on the live account host. The Live tab stores credentials independently. Activation requires both the server setting MONIME_MODE=live and the owner enable switch. Disabling checkout stops new sessions while verified callbacks for existing payments can still settle. Never use production credentials in staging.

[Monime checkout](https://docs.monime.io/docs/developer-resources/guides/checkout-session/overview) · [Webhook setup](https://docs.monime.io/docs/developer-resources/guides/webhook/getting-started)
