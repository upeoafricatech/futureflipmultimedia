# Orange Money Web Payment for Sierra Leone

## Merchant onboarding

1. Sign in to [Orange Developer and request Web Payment](https://developer.orange.com/products/payment/apply-orange-money/). Select Sierra Leone. Give the local team the existing partnership reference and request merchant onboarding, sandbox access and production certification. See the [Web Payment FAQ](https://developer.orange.com/apis/om-webpay/faq).
2. Ask the Orange Sierra Leone account manager for their current country integration pack, test wallet, approved checkout hostname, API paths, order ID format, settlement currency, amount units and rounding, payment limits, notification authentication and retry rules, and status examples. Request separate OAuth client ID, client secret and merchant key for each environment through their secure merchant channel. Keep these out of email, chat, source control and browser code.
3. Compare the pack with the assumptions below before enabling either environment. This adapter has been tested with simulated responses only. If anything differs, adapt the code and tests first.

## Settings

Copy the Orange block from `.env.example` into the server environment. Use `.env.local` only for isolated sandbox testing. For live use the deployment secret store. Keep the existing server encryption key stable while payments are pending.

| Suffix after ORANGE_SANDBOX_ or ORANGE_LIVE_ | Value |
| --- | --- |
| CLIENT_ID, CLIENT_SECRET, MERCHANT_KEY | Three separate credentials from Orange |
| API_COUNTRY | Adapter expects dev for sandbox and sl for live |
| CHECKOUT_HOST | Exact approved lower-case payment hostname without scheme, path or wildcard |
| CURRENCY | SLE only |
| AMOUNT_UNIT | major sends SLE 50 as 50, minor sends it as 5000. Confirm with Orange before setting |

The database chooses the environment using the same isolation rules as [Monime](MONIME.md). Configure the HTTPS account origin via `MONIME_ACCOUNT_ORIGIN` or `NEXT_PUBLIC_ACCOUNT_HOST`, and the public guest origin via `NEXT_PUBLIC_SITE_URL`. Apply migration `20261218000000_ticket_capacity_orange.sql` before enabling Orange in **Console → Finance → Billing**. Offline Orange Money remains a separate manual payment method. Disabling new orders does not prevent verification of existing sessions. Retain their credentials.

## Expected contract to confirm with Orange

- OAuth client credentials at `https://api.orange.com/oauth/v3/token`. The adapter posts JSON to `https://api.orange.com/orange-money-webpay/{dev|sl}/v1/webpayment` and `transactionstatus`. It expects a full UUID order ID and a payment URL, pay_token and notif_token.
- Allow per-order POST callbacks to `https://account.futureflipmultimedia.com/api/webhooks/orange/<order-uuid>`. Substitute the test account host for sandbox. The server checks the JSON notif_token and independently queries Orange for the stored order and amount. Only SUCCESS may fulfil an order. A browser redirect cannot confirm payment.
- Member return and cancellation go to `https://account.futureflipmultimedia.com/dashboard/payments?checkout=<order-uuid>`. Guest return and cancellation go to `https://www.futureflipmultimedia.com/guest?checkout=<order-uuid>`.
- Before launch, use the isolated sandbox to check member and guest tickets, paid voting and class access. Verify successful settlement once, duplicate callbacks, invalid tokens, abandoned checkout, expiry, delayed notifications and payment reconciliation. Confirm the amount in Orange's merchant statement matches the original SLE price. Keep live disabled until the partner validates the integration.

## Ticket quantities

In **Events → Tickets**, set each paid tier's total inventory, including existing sales and reservations. Free tiers may use unlimited admission or a fixed quantity. Review older tiers saved with a quantity of one before reopening sales. Changing the default does not increase existing inventory.
