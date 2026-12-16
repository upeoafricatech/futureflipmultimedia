# Operations and release checks

The console overview uses operational_report. Apply member_opportunities first. Compare 7, 14 or 30 calendar days in Freetown, including today so far, against the immediately preceding period. The export includes both periods and only metrics available to the viewer. Counts reflect current status, so voids and withdrawals can change historical totals. Guest passes are included in issued passes. Check-ins use the admission date. Use Finance for settlement and reconciliation.

## Repeatable checks

- Run pnpm check and pnpm audit --prod. Run the SQL tests on an isolated Supabase database. Check anonymous, member, sales and editorial access independently.
- With a local Next build using isolated credentials listening on port 3248, run node scripts/check-private-routes.mjs. Set FF_TEST_SANDBOX=1 for the console.sandbox.invalid and account.sandbox.invalid host configuration. The test only connects to loopback.
- In the console, compare the daily table against the CSV and confirm sales cannot export editorial data. Test mobile menu focus, Escape, keyboard skip links, 200% zoom and narrow screens. Check charts without relying on colour.
- Exercise member application submission and staff review, completion and staff certificate approval, download, public verification and revocation. Check that unauthorised accounts cannot retrieve a PDF.
- Follow [the notification setup](MEMBER_OPPORTUNITIES.md). Verify real device opt-in, delivery, opt-out, stale endpoint retirement and email delivery with a controlled inbox before enabling scheduled sends.
- Test Monime on isolated sandbox credentials, including cancellation, duplicate callbacks and reconciliation. Keep live payments disabled until provider testing and owner sign-off.
- Before promotion, the owner should review environment separation, staff access, backups and recovery, then smoke-test the selected build on iOS, Android and desktop with assistive technology. Local browser emulation does not cover installed app behaviour.
