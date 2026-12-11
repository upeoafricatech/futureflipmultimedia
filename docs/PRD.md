# FutureFlip PWA: Product Requirements Document

Prepared for FutureFlip Multimedia, Freetown · Draft 1.0 · 11 December 2026

## 0. How to use this document

This is the single source of truth for Codex and Grok Build. Save a copy in the repository as `docs/PRD.md`. Build in the order given in section 17, one ticket at a time.

Must means required. Proposed means it is not in the client’s documents and needs client approval before it is built.

Facts about the shows come from FutureFlip’s PDF, Word and PowerPoint files. Never invent names, figures, dates or fees. Where one is missing, show “To be announced”.

Section 2 lists conflicts in the source files that the client must resolve.

## 1. Product summary

One installable web app (PWA) for FutureFlip Multimedia: youth entertainment, media production and training from Freetown, Sierra Leone. It has three surfaces in one codebase:

- Public website: Rap Rampage, Dance Plus, The Skills Advantage Masterclass, media, voting and company information.
- Member area: Google sign-in, votes, masterclass registration, live classes, resources.
- Admin area: content, contestants, voting, classes, payments, users.

### Goals, in priority order

1. Fans find the next show, watch it and vote in under three taps.
2. People register for a masterclass and attend it live on the platform.
3. Sponsors and partners see credible reach figures and can make contact.
4. FutureFlip staff update everything without a developer.

Success measures (Proposed): monthly visitors, PWA installs, votes per round, registrations to paid conversion, live class attendance rate, partner enquiries.

Out of scope for version 1: native Android or iOS apps, paid voting, an online shop, two-way video classrooms, public comments.

## 2. Content checks before launch

| Item | What the files say | Action |
| --- | --- | --- |
| TikTok followers | 143.3K in the Rap Rampage section; 130K in the overview and Dance Plus | Client picks one current figure |
| YouTube subscribers | 9.05K and 8.8K | Same |
| FutureFlip Facebook followers | 92K (Rap Rampage) and 84K (Dance Plus / Rap Rampage) | Confirm whether these are the same page |
| Epic Radio / Slik TV Facebook | 171K / 155K and 168K / 151K | Same |
| Prize currency | “Le 100,000” and “Le 30,000” | Confirm these are new leones (SLE). This affects payment code and sponsor material |
| Dance Plus dates | Planning October 2026, Awards Night February; competition runs through December and January | As of today the competition should be under way. Confirm the real status and the exact Awards Night date |
| Rap Rampage Season 4 | Marked live; no champion yet | Confirm finale date and contestant list |
| Address | “Blackhall Road” and “Off Blackhall Road, Moyeba” | Pick one |
| Contact email | A personal Gmail address | Proposed: use an address on the company domain |
| Brand assets | Logo files and brand colours are not specified | Request logo (SVG), original photos and written permission to use them |

Store all reach figures in the database with an “as of” date so staff can update them. Never hard-code them.

## 3. Users and roles

| Role | Who | Can do |
| --- | --- | --- |
| Visitor | Anyone, not signed in | Browse, watch public streams, read, send enquiries |
| `member` | Signed in with Google | Vote, register for classes, attend, download resources |
| `instructor` | Mamud Jalloh and guest trainers | Run assigned sessions, moderate chat, upload resources, see attendance |
| `editor` | Content staff | Manage pages, news, media, contestants, champions |
| `admin` | Owner and trusted staff | Everything, including voting, payments, roles and settings |

A person can hold several roles. Roles live in their own table that users cannot write to.

## 4. Release phases

Dates are proposed and assume work starts in mid-December 2026.

| Phase | Target | Contents |
| --- | --- | --- |
| 1. Shows and voting | Mid-January 2027 | Public site, PWA, Google sign-in, voting, admin content and contestants. Must be stable before Dance Plus Awards Night |
| 2. Masterclass | February to March 2027 | Registration, manual payment confirmation, live classes, chat, resources, member dashboard |
| 3. Growth | April 2027 onward | Monime mobile money checkout, certificates, push notifications, Dance Plus applications |
| 4. VPS move | Later in 2027 | Self-hosting, see section 16 |

## 5. Sitemap and navigation

### 5.1 Desktop header

Logo (home) · Rap Rampage · Dance Plus · Masterclass · Watch · About · Contact · Vote button · Sign in button (avatar menu when signed in).

When a show or class is streaming publicly, show a red “Live” pill linking to `/watch/live`.

### 5.2 Mobile and installed app

Top bar: logo, Live pill, menu button. Fixed bottom tab bar:

| Tab | Route |
| --- | --- |
| Home | `/` |
| Watch | `/watch` |
| Vote | `/vote` |
| Learn | `/masterclass` |
| Me | `/dashboard` (sign-in screen if signed out) |

The menu button opens: Rap Rampage, Dance Plus, News, About, Mamud Jalloh, Partner with us, Contact, Install app.

### 5.3 Footer

Shows, Masterclass, Watch, News, About, Partner with us, Contact, Privacy, Terms, Voting rules, address, phone and WhatsApp, email, social links.

### 5.4 Full route map

| Route | Page | Phase |
| --- | --- | --- |
| `/` | Home | 1 |
| `/rap-rampage` | Show overview | 1 |
| `/rap-rampage/champions` and `/[slug]` | Champions and profiles | 1 |
| `/rap-rampage/contestants` and `/[slug]` | Current season | 1 |
| `/rap-rampage/army` | Rap Rampage ARMY | 1 |
| `/rap-rampage/studio` | Recording studio | 1 |
| `/rap-rampage/gallery` | Cypher photos | 1 |
| `/dance-plus` | Overview, prize, 2026–27 timeline | 1 |
| `/dance-plus/contestants` and `/[slug]` | Dancers and teams | 1 |
| `/dance-plus/apply` | Audition application (Proposed) | 3 |
| `/vote` and `/vote/[roundId]` | Voting portal | 1 |
| `/vote/rules` | Voting rules | 1 |
| `/watch` and `/watch/live` | Videos, channels, schedule, live player | 1 |
| `/masterclass` and `/masterclass/[slug]` | Training and registration | 1 (info), 2 (registration) |
| `/news` and `/news/[slug]` | Announcements and results (Proposed) | 1 |
| `/about` and `/about/mamud-jalloh` | Company and facilitator | 1 |
| `/partners` | Reach figures and sponsor enquiry | 1 |
| `/contact` | Form, phone, WhatsApp, map | 1 |
| `/privacy`, `/terms` | Legal | 1 |
| `/login`, `/auth/callback`, `/offline` | System | 1 |
| `/dashboard/*` | Member area | 1 basic, 2 full |
| `/admin/*` | Admin area | 1 and 2 |

## 6. Design system

### 6.1 Colour decision: dark navy, not pure black

Use deep navy as the public site’s base. It reads as a broadcast studio, suits both a rap show and a training programme, and is gentler for long reading than pure black. Keep near-black only behind video players. Dashboards use a light theme with a navy sidebar, because tables and forms are easier to work with on light surfaces.

| Token | Hex | Use |
| --- | --- | --- |
| `--night` | `#0B1533` | Public page background |
| `--studio` | `#15224A` | Cards, header, tab bar |
| `--stage` | `#05070F` | Video player surround |
| `--paper` | `#F5F7FD` | Text on navy; dashboard background |
| `--muted` | `#A9B4D0` | Secondary text on navy only |
| `--mic-gold` | `#F5B82E` | Primary buttons (navy text), prizes, Rap Rampage |
| `--dance-violet` | `#A78BFA` | Dance Plus accent on navy |
| `--on-air` | `#C92A30` | Live indicator only (white text) |

Gold marks the main action; red means live and nothing else. If the client’s logo conflicts with these accents, change the accent tokens and keep the navy base. Check every text and background pair meets WCAG AA.

### 6.2 Type

Headlines: Big Shoulders Display, weight 800, tall and condensed like a battle flyer.

Body and interface: Figtree, 400 to 700.

Load both with `next/font` so they are served from our own domain.

Scale in px: 14, 16, 20, 25, 32, 40, 56, 72. Body is never below 16 on mobile.

Sentence case. No all-caps labels above headings.

### 6.3 Layout and components

Mobile first from 360 px wide. Content maximum 1200 px. Spacing on a 4 px grid.

Real photographs of the cypher, studio and champions carry the design. No stock images.

The one signature element is the On Air strip at the top of the home page. It shows the most urgent thing: live now, voting open with countdown, next show, or registration open.

Radius: 6 px controls, 12 px media. Touch targets at least 44 px.

Motion only for the live pulse and responses to taps. Respect reduced motion.

Components: Button, OnAirStrip, ContestantCard, ChampionProfile, VoteSheet, Countdown, Timeline, VideoCard (thumbnail first, player loads on tap), ReachStat, EmptyState, Toast, ConfirmDialog, DataTable.

### 6.4 Voice

Short and plain. Buttons say what happens: “Vote for Korvayah”, “Reserve my seat”, “Watch live”. Errors say what to do next.

## 7. Technology and architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React, TypeScript strict. Install the latest patched 16.x |
| Styling | Tailwind CSS v4 and shadcn/ui, restyled with the tokens above |
| Backend | Supabase: Postgres, Auth, Storage, Realtime |
| Auth library | `@supabase/ssr` with publishable and secret keys. Do not use the legacy `anon` or `service_role` keys |
| Validation | Zod on every server input; react-hook-form |
| PWA | `app/manifest.ts` and a hand-written `public/sw.js` |
| Live classes | Cloudflare Stream Live, with OBS or vMix as the encoder |
| Public show streams | YouTube Live embed (free to viewers) |
| Payments | Manual confirmation first, Monime later |
| Tests | Vitest, Playwright, SQL tests with `supabase test db` |
| Tooling | Node 24 LTS, pnpm, ESLint, Prettier, Supabase CLI |

### Architecture rules

Pages are Server Components by default. Add `"use client"` only for interaction.

Changes go through Server Actions. Route Handlers are only for webhooks, tokens and callbacks.

Row Level Security (RLS) is on for every table. Hiding a button is not security.

The secret key is used only in server files that import `server-only`.

All schema changes are SQL files in `supabase/migrations`. No manual edits in the Supabase dashboard.

No host-specific services (Vercel KV, Blob, Cron, Edge Config). Set `output: "standalone"` so the app runs in Docker.

Use `proxy.ts` (Next.js 16’s replacement for `middleware.ts`) to refresh sessions and guard `/dashboard` and `/admin`. Check permission again inside each page and action.

```
src/
  app/
    (public)/        home, shows, watch, vote, masterclass, news, about
    (auth)/          login, auth/callback
    dashboard/       member area
    admin/           admin area
    api/             live token, webhooks
    manifest.ts
  components/        ui/, public/, dashboard/, admin/
  features/          voting/, masterclass/, live/, content/, payments/
                     (each: actions.ts, queries.ts, schema.ts)
  lib/               supabase/{client,server,admin}.ts, auth.ts, env.ts
  proxy.ts
supabase/            migrations/, seed.sql, tests/
public/              sw.js, icons/
Dockerfile
AGENTS.md
docs/PRD.md
```

## 8. Public page specifications

Every page has a unique title and description, a social share image, one `h1`, and designed loading, empty and error states.

| Page | Content, in order | Acceptance criteria |
| --- | --- | --- |
| Home | On Air strip; headline “Youth voices. Big stages. Real skills.”; Rap Rampage, Dance Plus and Masterclass blocks; reach figures; three champions; Rap Rampage in action photos; where to watch; Mamud Jalloh; partner call | On Air strip changes from admin data with no redeploy |
| Rap Rampage | Mission (music against drug abuse); facts: launched 2022, Season 4, one-hour show twice a week, Le 100,000; impact; achievements; links to champions, ARMY, studio, gallery; watch links; follow | Vote button shows only when a round is open |
| Champions | Ray Boy Blu (Season 1), Korvayah (Season 2), Spiff Apiff (Season 3), with biography, songs and links | A new champion is added from admin |
| ARMY | Collective story, members, “All Game Final”, “7 Kings”, Audiomack | Member list is editable |
| Studio | Equipment, skills taught, route to employment, photos | Gallery images are lazy loaded |
| Gallery | Cypher photos; presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah with captions | Images have alt text |
| Dance Plus | Purpose; what it builds; Le 30,000; timeline from October to Awards Night; outreach and channels | The current timeline stage is highlighted from dates in the database |
| Contestants | Photo, stage name, short biography, performance video | Only published records with consent show |
| Watch | Live player if on air; weekly schedule; videos by show; YouTube, Facebook, TikTok, Audiomack; Slik TV; Epic Radio 99.3 FM | Third-party players load only after a tap |
| Masterclass | About; seven modules (camera basics, photography, content creation, audio and video editing, live streaming, broadcast set-up, AI tools); who it is for; gains; date, time, venue, duration, fee (all “To be announced”); limited seats; facilitator; register | With no open class, the button reads “Tell me when registration opens” |
| Mamud Jalloh | Biography, experience timeline, training experience, social media managed, skills, languages, work photos | Matches the source documents |
| Partners | What sponsors support; channels and reach with “as of” date; enquiry form | Enquiry is saved and visible in admin |
| Contact | Form; +232 79 04 51 09 call and WhatsApp links; email; address | Form is validated and spam protected with Cloudflare Turnstile |
| Voting rules, Privacy, Terms | Editable legal text | Client approves the wording before launch |

Watch links from the source files:

- YouTube: https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA
- “Hog Don Born”: https://www.youtube.com/watch?v=JliTptW6Sl0
- “All Game Final”: https://www.youtube.com/watch?v=p2S98wf2ZYE
- Facebook: https://www.facebook.com/rampagesl
- TikTok: https://www.tiktok.com/@rap_rampage
- Audiomack: https://audiomack.com/raprampagearmy and https://audiomack.com/ray-boy-blu-official

## 9. Sign-in and accounts

Must: Google is the only sign-in method for members and staff in version 1. Browsing never requires an account.

`/login?next=/vote` shows “Continue with Google”.

Call `signInWithOAuth({ provider: 'google', options: { redirectTo: SITE_URL + '/auth/callback?next=...' } })`.

`/auth/callback` calls `exchangeCodeForSession`, then redirects. Accept `next` only if it starts with a single `/`.

A database trigger creates the profile and the `member` role.

First registration for a class asks for full name, phone or WhatsApp number, district and age group. Voting asks for nothing extra.

Protect pages with `supabase.auth.getClaims()`, never with `getSession()` alone.

In-app browsers (Must). Much traffic will arrive from TikTok, Facebook and Instagram, whose built-in browsers can block Google sign-in. Detect them (`FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)`) and, before sign-in, show “Open this page in Chrome or Safari” with a copy-link button. Test on real phones.

Google setup: create an OAuth web client, add the Supabase callback URL, add localhost and production redirect URLs in Supabase, and publish the consent screen with the Privacy and Terms links.

First admin: the owner signs in once, then a developer inserts the `admin` row with a one-off SQL statement. Staff accounts must have Google two-step verification on.

## 10. Member dashboard (public side)

| Route | Contents |
| --- | --- |
| `/dashboard` | Next class with countdown, join button when live, open voting rounds, registration and payment status |
| `/dashboard/classes` | My registrations: pending, confirmed, waitlisted, cancelled |
| `/dashboard/classes/[id]` | Sessions, resources, replays, attendance |
| `/dashboard/classes/[id]/live/[sessionId]` | Live player, chat, session notes |
| `/dashboard/votes` | My voting history |
| `/dashboard/certificates` | Download certificates (Phase 3) |
| `/dashboard/profile` | Name, phone, district, notification choices, delete my account |

## 11. Admin dashboard

Desktop first, but live moderation and payment confirmation must work on a phone. Every list has search, filters, pagination and CSV export where useful. Destructive actions need confirmation and are written to the audit log.

| Route | What staff do | Who |
| --- | --- | --- |
| `/admin` | See registrations, pending payments, votes today, enquiries, next session | editor, admin |
| `/admin/site` | Set On Air strip, show schedule, reach figures, contacts | editor, admin |
| `/admin/news`, `/admin/media`, `/admin/gallery` | Create, edit, publish | editor, admin |
| `/admin/seasons` | Manage Rap Rampage and Dance Plus seasons, timelines, prizes | editor, admin |
| `/admin/contestants` | Profiles, photos, consent record, champion flag | editor, admin |
| `/admin/voting` | Create rounds, choose contestants, open, close, show or hide results, view tallies, export | admin |
| `/admin/classes` | Create classes and sessions, seats, fee, go live, end, enable replay | admin; instructor for assigned classes |
| `/admin/classes/[id]/live` | Preview, viewer count, moderate chat, pin a message | instructor, admin |
| `/admin/enrollments` | Approve, waitlist, cancel | admin |
| `/admin/payments` | Confirm or reject with a transaction reference | admin |
| `/admin/users` | View users, grant and remove roles, suspend | admin |
| `/admin/enquiries` | Read and mark handled | editor, admin |
| `/admin/audit` | Who changed what and when | admin |

## 12. Database specification

All tables are in `public`, use `uuid` primary keys (`gen_random_uuid()`), have `created_at` and `updated_at` as `timestamptz`, and have RLS enabled in the same migration that creates them.

| Table | Key columns |
| --- | --- |
| `profiles` | id (= auth.users.id), full_name, avatar_url, phone, district, age_group, suspended_at |
| `user_roles` | user_id, role (`admin`, `editor`, `instructor`, `member`); primary key (user_id, role) |
| `seasons` | show (`rap_rampage`, `dance_plus`), number, title, status, prize_amount, currency |
| `season_stages` | season_id, title, starts_on, ends_on, sort |
| `contestants` | season_id, stage_name, slug, bio, photo_path, video_url, is_champion, is_army, is_published, is_minor, consent_recorded_at |
| `voting_rounds` | season_id, title, opens_at, closes_at, status (`draft`, `open`, `closed`), show_results |
| `round_contestants` | round_id, contestant_id; primary key on both |
| `votes` | round_id, contestant_id, voter_id; unique (round_id, voter_id) |
| `masterclasses` | slug, title, summary, mode, venue, starts_at, ends_at, fee_amount (null = TBA), currency, seat_limit, registration_closes_at, status |
| `class_instructors` | masterclass_id, user_id |
| `class_sessions` | masterclass_id, title, starts_at, status (`scheduled`, `live`, `ended`), replay_enabled |
| `session_streams` | session_id, live_input_id, video_id. Server access only |
| `enrollments` | masterclass_id, user_id, status (`pending`, `confirmed`, `waitlisted`, `cancelled`); unique pair |
| `payments` | enrollment_id, method, amount, currency, reference, status (`pending`, `paid`, `rejected`, `refunded`), verified_by, provider_event_id (unique) |
| `chat_messages` | session_id, user_id, body (max 500), is_hidden, is_pinned |
| `attendance` | session_id, user_id, first_seen_at, last_seen_at |
| `resources` | masterclass_id, title, file_path |
| `certificates` | enrollment_id, verify_code (unique), issued_at |
| `posts`, `media_items`, `gallery_images`, `partners` | content fields, is_published, sort |
| `site_settings` | key, value (jsonb): On Air strip, schedule, reach figures with as_of, contacts |
| `enquiries` | name, contact, topic, message, handled_at |
| `push_subscriptions`, `audit_log` | device subscription; actor_id, action, entity, entity_id, details |

### 12.1 Critical SQL

Use this as written; add the remaining tables around it.

```sql
create type public.app_role as enum ('admin','editor','instructor','member');

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create function public.has_role(r public.app_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = r);
$$;

-- after creating voting_rounds, round_contestants and votes:
alter table public.votes add foreign key (round_id, contestant_id)
  references public.round_contestants (round_id, contestant_id);
alter table public.votes enable row level security;
create policy "read own votes" on public.votes
  for select to authenticated using (voter_id = (select auth.uid()));
-- no insert, update or delete policy: voting only through the function

create function public.cast_vote(p_round uuid, p_contestant uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not_signed_in'; end if;
  if exists (select 1 from public.profiles
      where id = (select auth.uid()) and suspended_at is not null) then
    raise exception 'suspended';
  end if;
  if not exists (select 1 from public.voting_rounds
      where id = p_round and status = 'open'
        and now() >= opens_at and now() < closes_at) then
    raise exception 'round_closed';
  end if;
  insert into public.votes (round_id, contestant_id, voter_id)
  values (p_round, p_contestant, (select auth.uid()));
end $$;

revoke execute on function public.cast_vote(uuid, uuid) from public, anon;
grant execute on function public.cast_vote(uuid, uuid) to authenticated;
```

Also write these database functions:

- `round_results(round_id)`: returns counts only if `show_results` is true or the caller is admin.
- `enroll(masterclass_id)`: locks the class row, counts confirmed and pending seats, then creates a `pending` or `waitlisted` enrollment. This prevents overbooking.
- `handle_new_user()`: trigger on `auth.users` that creates the profile and member role.

### 12.2 Access rules

| Data | Visitor | Member | Staff |
| --- | --- | --- | --- |
| Published content | Read | Read | Editor and admin write |
| Profiles | None | Own read and update | Admin read, suspend |
| Votes | None | Own read; vote by function | Admin reads totals |
| Enrollments and payments | None | Own read | Admin manages |
| Sessions, resources, chat | None | Confirmed students only | Assigned instructor and admin |
| Stream identifiers | None | None | Server only |
| Enquiries | Submit through server action | Submit | Editor and admin read |
| Roles | None | Own read | Admin, through server action |

Users must not be able to change `suspended_at` on their own profile; grant update only on the editable columns. Storage buckets: `public-media` (public read, staff write), `class-resources` and `certificates` (private, signed URLs). Limit images to 5 MB and strip location metadata.

## 13. Feature behaviour

### 13.1 Voting

Default rule: free, one vote per Google account per round, no changing a vote. The client must confirm this.

Flow: open `/vote`, pick a contestant, sign in if needed, return to the same choice, confirm, see success and a share button.

A second attempt shows “You have already voted in this round”.

Rate limit vote attempts and add Turnstile if abuse appears. One account per person cannot be guaranteed, so say so in the voting rules.

Admin export includes time and contestant so unusual spikes can be reviewed.

### 13.2 Live masterclass

The trainer broadcasts one-to-many from OBS or vMix. Students watch on the platform and ask questions in chat.

Admin creates a session; the server creates a Cloudflare live input with signed playback required and recording on.

The trainer copies the RTMPS address and stream key from the server-rendered admin screen. The key is never stored in the database or sent to students.

“Go live” sets the session to `live` and notifies enrolled students.

`POST /api/live/[sessionId]/token` checks sign-in, confirmed enrollment and session state, then returns a short-lived playback token (2 hours, renewable).

Chat uses Supabase Realtime on a private channel, limited to one message every 3 seconds. Staff can hide and pin.

A heartbeat each 60 seconds records attendance.

After ending, the replay appears only if enabled.

Signed playback limits link sharing but cannot stop screen recording. Cloudflare lists $1 per 1,000 minutes watched and $5 per 1,000 minutes stored. Example: 50 students watching 3 hours is 9,000 minutes, about $9 for viewing, plus storage. Public Rap Rampage and Dance Plus streams stay on YouTube.

Put the provider behind `features/live/provider.ts` (`createLiveInput`, `getPlaybackToken`, `endSession`) so it can be replaced.

### 13.3 Registration and payment

Member reserves a seat; status is `pending`.

Free class: confirm at once. Paid class: show payment instructions (Orange Money, Afrimoney or cash) and ask for the transaction reference.

Admin checks the money arrived, then confirms. Only this confirms access; a typed reference does not.

Send the result by email and show it in the dashboard.

Phase 3: replace manual steps with Monime checkout sessions. Confirm access only from a verified webhook, check the amount, and ignore repeated events. The client needs a Monime merchant account.

Write a refund and cancellation policy before charging.

## 14. PWA requirements

Manifest: name “FutureFlip Multimedia”, short name “FutureFlip”, `start_url` `/`, `display` `standalone`, theme and background `#0B1533`, icons 192, 512 and maskable 512, shortcuts to Vote, Watch and My classes.

Install: show a small prompt after the second visit. On iPhone, show the Share then “Add to Home Screen” steps.

Cache first for hashed assets, fonts and icons. Stale while revalidate for public images. Network first with offline fallback for public pages.

Never cache `/admin`, `/dashboard`, `/auth`, `/api`, Supabase requests or video.

Voting, registration and chat need a connection. Say so; never queue a vote offline.

Version the cache and offer “Update available” when a new worker is waiting.

Push notifications (Phase 3): ask only after a user taps “Notify me”.

## 15. Quality, security and privacy

Performance (mid-range Android on slow mobile data): Largest Contentful Paint under 2.5 s, layout shift under 0.1, interaction delay under 200 ms, home page under 1 MB on first load, initial JavaScript under 200 KB compressed. Use `next/image`, responsive sizes and no autoplay.

Accessibility: WCAG 2.2 AA, keyboard support, visible focus, labelled fields, captions where available.

Security: RLS tests for every table; Zod validation; rate limits on vote, enquiry, enrollment and chat; webhook signature checks; content security policy and standard headers; no secrets in the repository; dependency checks in CI.

Young people (Must): The shows serve youth. Contestants under 18 need recorded parent or guardian consent before publication. Never publish their phone, school or address. The client must set a minimum account age and a rule for under-18 class registration. Offer account and data deletion. Have a local adviser review the privacy and competition terms.

SEO and analytics: sitemap, robots, Open Graph images, structured data for organisation and events, and privacy-friendly analytics. Track watch tap, vote cast, registration started and completed, install.

Backups: use a paid Supabase plan before launch so the project is not paused and has daily backups. Test one restore. Back up Storage files separately.

## 16. Moving to a VPS

Decide at the time between moving only the web app (simpler, keep hosted Supabase) and also self-hosting Supabase with Docker (more control, more maintenance).

Do from day one: Dockerfile, standalone build, all configuration in environment variables, migrations in Git, no host-only services, file paths (not full URLs) stored in the database.

### Move checklist

- Provision the VPS with Docker, a reverse proxy with HTTPS, firewall, monitoring and off-server backups. Proposed starting size for full self-hosting: 4 vCPU, 8 GB RAM, 160 GB SSD.
- Rehearse on a staging server.
- Dump and restore Postgres including the `auth` schema, then copy Storage objects.
- Set new keys, SMTP, and the Google redirect URL. Expect users to sign in again.
- Re-run RLS, sign-in, voting and live tests, then lower DNS TTL and switch over outside show hours.
- Keep the old project read-only for two weeks.

## 17. Build plan for Codex and Grok Build

Work on one ticket per branch. Do not let two agents edit at the same time. Suggested split: one agent builds, the other reviews the diff against this PRD, then swap as needed.

| # | Ticket | Done when | Suggested builder |
| --- | --- | --- | --- |
| 1 | Scaffold project, tooling, env validation, CI, Dockerfile, AGENTS.md | `pnpm check` and Docker build pass | Codex |
| 2 | Design tokens, fonts, layout, header, tab bar, footer | Matches sections 5 and 6 at 360 and 1440 px | Grok Build |
| 3 | Migrations, RLS, functions, seed from source documents | `supabase test db` proves section 12.2 | Codex |
| 4 | Google sign-in, callback, proxy, roles, in-app browser notice | Member cannot open `/admin` | Codex |
| 5 | Public show, champion, about, contact, partner pages | Section 8 criteria pass | Grok Build |
| 6 | Admin shell, content, contestants, settings, uploads | Staff publish a champion without code | Codex |
| 7 | Voting rounds, public voting, results, export | Duplicate and closed-round votes fail in tests | Codex |
| 8 | PWA, SEO, performance, accessibility; launch Phase 1 | Installs on Android and iPhone; budgets met | Grok Build |
| 9 | Classes, sessions, enrollment, manual payments, dashboard | Seat limit holds under parallel requests | Codex |
| 10 | Live provider, player, chat, attendance, replay | Unenrolled user gets no token; one full rehearsal | Codex |
| 11 | Monime, certificates, push, applications | Repeated webhook changes nothing | Either |

### Prompt to start each ticket

```text
Read AGENTS.md and docs/PRD.md. Implement ticket <N> only.
First list your plan and the files you will change, then wait.
After approval, implement with tests, run pnpm check, and report
what passed, what failed, and any PRD conflict. Do not invent content.
```

### 17.1 AGENTS.md

Copied into the repository root. Both Codex and Grok Build read this file. See `AGENTS.md`.

### 17.2 Environment variables

```bash
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_STREAM_API_TOKEN=
CLOUDFLARE_STREAM_SIGNING_KEY_ID=
CLOUDFLARE_STREAM_SIGNING_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
EMAIL_API_KEY=
MONIME_SPACE_ID=
MONIME_ACCESS_TOKEN=
MONIME_WEBHOOK_SECRET=
```

### 17.3 Launch tests

- A visitor browses every public page signed out.
- Google sign-in works on Android Chrome, iPhone Safari and from a TikTok link.
- One vote succeeds; the second and a late vote fail.
- A member cannot read another member’s data through the API.
- A pending student cannot open class sessions or get a playback token.
- Admin changes the On Air strip and it appears without a redeploy.

## 18. Questions for the client

- Is voting free? One vote per round, per day, or more?
- Which figures in section 2 are correct, and are the prizes in new leones?
- What are the Dance Plus status, Awards Night date and Season 4 finale date?
- Will the first masterclass be free or paid, online, in person or both? Is two-way video needed?
- Can you supply the logo, original photos, consent records and a domain name?
- Who will run the admin day to day, and who confirms payments?
- What monthly budget covers hosting, database, video and email?

## 19. Technical references

- Supabase API key change
- Supabase server-side auth
- Next.js releases and security notices
- Cloudflare Stream Live
