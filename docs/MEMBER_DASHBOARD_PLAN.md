# FutureFlip member dashboard

Proposal for review · 13 December 2026

## Product direction

Give each member a quick answer to three questions. What can I join now? What have I supported? What should I come back for?

Keep the public site open. Let visitors explore a show, artist, class or voting round before signing in. After authentication, return them to that exact choice for confirmation. A sign-in alone must never enrol a member, spend money or submit a vote.

The existing member area has a protected layout, role and profile lookups, a class selection handoff and placeholder panels. The checked-in migrations cover profiles, roles, enquiries and site settings. The features below require additional application data. Verify the deployed schema separately before planning migrations.

## Overview from top to bottom

1. **Member header** — FutureFlip home link, greeting, notification bell with unread count, avatar and account menu. No staff role list on the member home screen.
2. **One featured action** — prioritise a confirmed live class, then a class starting soon, a followed voting round about to close, a live show, or a new episode. Offer one primary button with the action and relevant time. Place competing events in Up next. Never infer live status from a season label.
3. **Up next** — compact agenda for shows, classes, voting deadlines, auditions and results. Display local time with a timezone label, event details and a reminder toggle. Changes and cancellations replace the previous schedule.
4. **Continue watching or listening** — a horizontal collection of saved or recently opened media. Resume at a timestamp only when the player actually provides reliable progress.
5. **My season** — the last contestant supported, confirmed votes, official result if available and a link to the full record. Hide money by default on the overview. Use a private detail page for amounts.
6. **Learning** — show the next lesson, registration status or newly unlocked replay. Avoid repeating a live class already featured above.
7. **From the community** — selected releases, performances and news from followed programmes. End with a clear route back to public discovery.

For a new account, start with available shows, a class invitation and an optional choice of interests. Let the member skip setup. Omit empty activity sections. For a returning member, restore their interests and useful actions. If content is unavailable, give an honest explanation and one relevant next step.

## Navigation and screens

Keep the public bottom navigation and its Me destination. Inside the member area use one bottom bar on phones with **My home, Listen, Learn, Votes, More**. More opens the schedule, saved items, payments, certificates, profile, support and a return to the public site. Keep Watch accessible from the media area and featured player. On desktop use a grouped sidebar with those destinations and a persistent link to the public site. Keep the account and notification controls within easy reach.

| Route | Member experience |
| --- | --- |
| /dashboard | Personalised overview and a single next action |
| /dashboard/music | Audiomack releases, artist pages, favourites, recent tracks and a route to Watch |
| /dashboard/library | Saved songs, performances, articles and class materials with filters |
| /dashboard/classes | Discover classes, follow a topic, view registrations and completed classes |
| /dashboard/classes/[id] | Registration, payment status, session calendar, attendance, resources and replays |
| /dashboard/classes/[id]/live/[sessionId] | Authorised player, session notes, moderated questions and reconnect controls |
| /dashboard/votes | Programme, season, round and contestant history with official outcomes |
| /dashboard/support | Programme totals, paid vote quantities, refunds and spending by season |
| /dashboard/payments | Private transaction history for voting and classes, receipts and issue reporting |
| /dashboard/schedule | Upcoming and past events with filters, reminders and calendar export |
| /dashboard/notifications | Unread and saved notices, direct links, mark as read and preference controls |
| /dashboard/certificates | Issued certificates and verification links when available |
| /dashboard/profile | Display name, photo, district, contact details, interests, privacy and account controls |
| /dashboard/help | Payment, voting and class assistance linked to the relevant record |

## Feature decisions

### Music and video

Start with Rap Rampage ARMY and Ray Boy Blu from the existing channel catalogue. Curate approved track and album links. Test official Audiomack embeds and available controls on installed Android and iOS PWAs before committing to persistent playback. Load third-party media only after a deliberate tap and applicable consent. Offer Open in Audiomack if an embed fails. Save favourites in FutureFlip independently of an Audiomack account. Avoid two simultaneous players. Do not promise background audio, downloads or precise resume until supported and tested.

### Voting and support

Group by programme and season, and show each round separately. Each entry needs the artist or team, round, time, vote type, quantity, payment status if applicable, allocation status and published result. Provide an expandable history when a member backs more than one contestant in a season.

Keep three independent records.

- **Payment** — pending, verified, failed, partially refunded or refunded. Preserve the original amount, currency, fees and refund history.
- **Votes** — pending allocation, credited, rejected or reversed. Only valid credited quantities count. A retry must never allocate twice.
- **Result** — awaiting publication, advanced, eliminated or season champion, only where supported by an official result. A round win is distinct from a season win. Support corrected results.

Show “You backed the champion” only for a credited vote linked to the published season winner. If members voted for several acts, name the winning pick. Keep this private unless the member chooses to share. A share image should exclude amounts, contacts and transaction references.

For each programme and currency, show gross verified vote purchases, completed refunds and net paid voting spend. Separate fees, pending charges, unallocated purchases and class fees. Do not describe the amount as artist earnings. A verified payment without an allocation needs a visible reconciliation status and a support action. Never prompt a second payment to resolve it.

The PRD defers paid voting in version one. The existing public rules describe both free and paid voting. Build the history model for both, enable free voting first and keep paid checkout disabled until the owner confirms the round rules, currency, price, limits, eligibility, refund handling and payment verification process. Never infer a price from a prize or prototype amount.

### Learning

Preserve the topic selected before sign-in. A topic follow is separate from a registration. When a class opens, show schedule, fee, capacity status and cancellation terms before confirmation. Confirm free seats when available. Support pending payment review, confirmed, waitlisted and cancelled registrations. A confirmed member can join only an eligible live session. Provide playback recovery, private resources, attendance and replays as authorised. Issue certificates only from recorded completion and approval.

### Alerts and schedule

Use a member inbox as the durable record. Add opt-in email and push delivery by category. Ask for device permission after the member chooses a reminder. Explain installation where required and retain an inbox fallback. Offer optional early reminders and at-start alerts with quiet hours and a digest for general news.

| Trigger | Recipient | Destination |
| --- | --- | --- |
| Event published, moved or cancelled | Followers and registered attendees | Updated event |
| Voting opens or nears closing | Interested members still eligible | Matching round |
| Votes credited or payment needs review | Purchaser only | Private transaction |
| Results released or corrected | Participants and followers | Published result and personal pick |
| Class opens, seat offered or registration changes | Topic followers or affected student | Class details |
| Class starts or replay becomes available | Eligible students | Classroom or replay |
| New release, performance or audition | Opted-in followers | Track, episode or announcement |

Schedule alerts from published event times, deduplicate per member, event revision and channel, and cancel obsolete jobs. Keep sensitive details out of device previews. Early access requires an explicit member publication window from staff. Do not guarantee delivery order across devices.

## Design and implementation

Reuse Outfit, the plum header, gold primary actions, violet highlights, existing show photography and the mobile navigation motion. Use the lighter dashboard surface for receipts and longer records. Use image-led features for entertainment. Avoid large repeated panels, technical role labels and unverified numbers. Support reduced motion, keyboard navigation, readable contrast, safe areas and compact touch layouts. Use lists on phones and tables only where space allows.

Keep member screens separate from the future console. Agree on shared IDs, permissions, state transitions and events before connecting its UI. Staff publish schedules, media, results and class access. Members manage only their own choices and records. The console integration should use the same authorised operations and audit trail.

Use the existing Next.js and Supabase stack. Add migrations, row-level security, policies and tests together. Validate inputs and recheck permissions server-side. Restrict private resources to eligible members. Use server-verified transactions, idempotent vote allocation and an auditable refund history. Do not cache personal pages, payments or protected video in the service worker. Never queue private submissions offline.

## Recommended build order

1. **Account foundation and overview** — verify Google and email flows, return paths, profile creation, suspension handling, sign-out and member isolation. Approve mobile and desktop previews for new and returning accounts.
2. **Schedule and inbox** — build follows, events, reminders, notification preferences and in-app delivery. Establish the publication contract for the console.
3. **Media** — test Audiomack, integrate Watch, add favourites and recently opened content. Verify no autoplay and graceful player failures.
4. **Voting and support** — implement free vote history, result publication, private season summaries and transaction visibility. Test duplicates, corrections and missing results.
5. **Classes** — registration, waitlists, payment review, live entry, resources and replays. Test capacity races and revoked access.
6. **Paid features and delivery** — enable approved paid voting, reconciliation, refunds, email and push delivery, then certificates and optional personalised season recaps.

Each release should pass lint, type checking, tests, build and applicable database tests. Verify two different member accounts cannot read or alter each other's data. Test small phones, tablets, desktop, installed PWA, slow connections, expired sessions and unavailable third-party media. Keep preview histories out of production.
