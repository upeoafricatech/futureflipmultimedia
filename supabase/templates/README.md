# FutureFlip authentication emails

In Supabase Authentication → Email Templates, open each named template. Copy the subject below and paste the complete matching HTML file into Source. Save each separately.

| Template | Subject |
|---|---|
| [Confirm sign up](01-confirm-sign-up.html) | Confirm your FutureFlip email address |
| [Invite user](02-invite-user.html) | You’re invited to FutureFlip |
| [Magic link or OTP](03-magic-link.html) | Your FutureFlip sign-in link |
| [Change email address](04-change-email.html) | Confirm your FutureFlip email change |
| [Reset password](05-reset-password.html) | Reset your FutureFlip password |
| [Reauthentication](06-reauthentication.html) | Your FutureFlip security code |

## Setup

- Deploy the app first. Enable Confirm email for email signups. Google uses its own OAuth flow. Both the member and staff signup forms accept numeric codes of 6 to 10 digits. Staff permissions are still checked separately.
- Allow the account host’s /auth/callback with its next query for signup and password recovery, and the console host’s /console/login for staff. Check the Site URL and SMTP sender in Supabase. A Resend API key in the app alone does not configure Auth delivery.
- Keep the double braces intact. Supabase supplies the real token and link. Use one method per email. Code expiry and resend limits follow project settings. Test with a fresh address in each flow.
- Save a dark, transparent PNG under Console → Settings → Logo. Check https://www.futureflipmultimedia.com/api/email-logo after deployment. It serves the saved public-media upload, with the app icon as fallback. Email clients may cache older logos. For a different public host, change the logo and social icon URLs in all six sources.
- Templates style messages sent by Supabase. They do not enable new login providers, create an invitation workflow or grant access.
