# FutureFlip Masterclass · Phase 5 delivery plan

14 December 2026 · Planning only. Daily and Lottie approved for the future build. No integrations, dependencies, live rooms or schema changes are part of this plan.

## Goal and product decisions

A student should be able to discover a class, secure a place, learn at their own pace, join a group call, access files and later see what they completed, all from **Masterclasses**. A trainer should be able to publish and run that class without handling embed code, storage paths or meeting credentials.

The latest product direction supersedes the broadcast and recording proposal in PRD §13.2 for Masterclass. Use private Daily group calls inside FutureFlip. Disable platform recording, transcription, automatic capture, streaming and replay generation. Keep attendance metadata only. Pre-produced lessons are separately authored unlisted YouTube videos. Public entertainment streams remain separate. Update the PRD and reconcile existing replay references before the build.

## Audit of the current application

| Surface | Existing implementation | Remaining work |
| --- | --- | --- |
| Member home and account | Personalised home, next items, profile, preferences, sessions, password and closure controls | Surface the next lesson and class reminders. Preserve the separate console identity. Google access stays feature gated. |
| Watch and library | Inline YouTube playback, saved videos, outbound Audiomack | Keep learning progress separate from entertainment favourites. |
| Tickets and votes | Member history, guest recovery, free and manual payment review, existing member Monime path | Guest hosted payment, automated vote and class payment confirmation, reconciliation and live mail delivery checks remain. No automatic approval from a typed reference. |
| Notifications and help | Event inbox with read state and help content | Add per-member class updates, reminders and deep links. Support cases are separate work. |
| Public Masterclass | Topic catalogue and links into the chosen session | Carry selection through authentication, add accurate availability, prerequisites, instructor, schedule and a syllabus preview. |
| Member Masterclass | Registration cards, waitlists, payment submission, status, access-gated external recording and meeting links | Embedded lessons and calls, progress, resources, history, completion and recovery. |
| Console | Owner/editor wizard with Details, Lessons, Pricing and Access. Ordered YouTube modules, publication state, enrolment review and waitlist admission | Structured courses, preview, resources, scheduled meetings, host controls, attendance and reporting. |
| Hidden routes | Schedule, Certificates, My support and Payments currently render placeholder text in `dashboard/[section]` | Keep off the sidebar. Start with class dates and achievements inside learning. A site-wide calendar, approved certificates, support cases and consolidated receipts need separate acceptance criteria. |

Sources in this repository include `src/app/dashboard/classes`, `src/app/console/(console)/classes`, `src/components/public/masterclass/class-stage.tsx`, `src/lib/programmes.ts`, `src/app/dashboard/notifications/page.tsx`, the original learning and class modules migrations, and the member access migration. This is a source audit. No live student data was queried.

## Student journey

Keep the existing sidebar entry and `/dashboard/classes?session=…` links. Use a single learning home with **My learning**, **Explore** and **History**. Use deep links for individual lessons and meetings so Back restores the selected class and scroll position. Avoid duplicating these views in the sidebar.

1. **Discover.** Visitors browse class summaries and public episode titles. Show free, paid, registration closed or full accurately. Show dates in Freetown time with the learner’s local conversion where useful. Unknown details say “To be announced”. An expression of interest never reserves a seat.
2. **Register.** Require an active verified member to enrol, including people who previously used guest tickets or voting. Return to the chosen session after sign-in. Show price, currency, schedule, requirements, capacity state and cancellation terms. Confirm explicitly. Never auto-enrol on page load.
3. **Continue.** Prioritise a live session the learner can actually join, then the last unfinished lesson, then the next scheduled session. Show the class cover, instructor, next action and completed count. Separate pending registrations from playable classes. New members see Explore and a clear first action.
4. **Learn.** Within a class use **Lessons**, **Resources** and **Live sessions**. On desktop show the player alongside the ordered syllabus. On phones show the player above a collapsible list with the next action near the thumb. Keep one player mounted at a time. Display lesson title, objective, notes, captions information, attachments, previous and next controls.
5. **Complete.** Mark finished episodes with a green check, struck-through title and completion date. Remove them from Remaining and leave them replayable under Completed and All. Show both “3 of 8 lessons” and a progress bar with a numeric percentage. Use the existing brand colour during progress and a success token at completion. Text and icons carry meaning without colour.
6. **Return.** History lists completed courses, individual learning dates, attended calls and durations. A cancelled, refunded or archived enrolment retains appropriate history, with protected actions disabled. Completing a course does not issue an accreditation by itself.

### Registration and payment rules

| Event | Result |
| --- | --- |
| Free place available | Confirm immediately after the member confirms. |
| Paid place available | Reserve pending payment. Show configured methods, reference instructions and the deadline if configured. |
| Class full | Waitlist without charging. On staff admission, recheck capacity and confirm free places or request payment. |
| Reference submitted | Show under review and prevent duplicate submissions. Approval unlocks access. Rejection shows a safe reason and allows correction on the same enrolment. |
| Cancelled, refunded, suspended or access expired | Deny new content, file and room requests immediately. Revoke active call access. Preserve the audit trail. |
| Registration closed | Deny new registrations. Confirmed learners retain published material within their access window. |
| Archived | Retain history, hide enrolment and stop playback, downloads and calls. |

Preserve the transactional class lock, unique member/class registration, revision checks, capacity checks and fee snapshot. Pending, submitted and rejected reservations currently consume seats. Define expiry and re-entry rules explicitly before enabling automatic release. Never expire a submitted payment during review or ask someone to pay again for a disputed receipt. Keep staff-mediated refunds distinct from provider refunds. Automatic payments later require signed provider verification, matching amount and currency, idempotency and reconciliation.

## Lesson playback and progress

- Accept YouTube watch, short, share, embed and privacy-enhanced URLs, or pasted iframe markup. Extract exactly one validated YouTube ID and discard arbitrary HTML, scripts, query options and other hosts. Preview the resolved title and thumbnail before publishing. Never execute pasted markup. Provide a manual title when metadata is unavailable.
- Prefer a dedicated FutureFlip learning channel with embedding enabled, captions and unlisted visibility. Save the ID and lesson metadata. No video uploads to FutureFlip. YouTube links can be shared outside the site. Enrolment protects discovery inside FutureFlip, not the media once the link is known. Highly restricted paid media would need another delivery model.
- Load the player on demand. Use inline playback, keyboard controls, native captions, quality and speed controls where available, and same-channel related videos. At the end, replace the finished player with a FutureFlip next-lesson or completion panel. Do not auto-start unrelated content. YouTube does not support completely disabling recommendations.
- Record last position on a throttled interval while playing, on pause and when switching lessons. Save the furthest watched position separately from resume position. On return, offer Resume or Start over. Stop timers on unmount. Retry transient failures while the same user is active and show when a change has not synced.
- Use stable episode IDs and content versions. Reordering or retitling preserves history. Replacing a video starts a new version. Pin completion requirements for existing enrolments so additions do not silently revoke an earned completion. Treat duplicate save or end events as one completion. Prevent stale tabs from clearing completed work.
- Proposed default for self-paced lessons is completion on player end, with an accessible manual completion alternative for eligible lessons. Seeking alone never marks a lesson complete. Separate self-reported completion from verified assessment or attendance. Avoid using browser playback alone for certification.
- Calculate progress from completed required episodes divided by published required episodes in the learner’s curriculum. Optional extras are separate. Show live attendance separately when there are no episodes. Never divide by zero. For hybrid courses show outstanding required calls separately before declaring the course complete.
- Handle disabled embeds, removed videos, blocked cookies, loss of signal and private videos with retry, support and a permitted fallback. Preserve progress. Never count a failed load as a completed lesson.

## Resources and design

Use a private Supabase Storage bucket for approved class and lesson files. Start with PDFs, worksheets, slides and images. Define size limits and permitted file types, inspect content, reject executable material, and validate upload ownership and destination on the server. Keep file versions, descriptive labels, accessible alternatives, sizes and upload dates. Issue short-lived signed downloads after rechecking enrolment. Remove abandoned uploads safely. No public bucket listing or reusable public file URLs. Explain that previously downloaded files cannot be withdrawn from a member’s device.

Use real covers and instructor portraits with a consistent set of original camera, waveform, editing and studio illustrations for empty states. Use small local Lottie files for a first lesson, a completed module and a finished course. Load animation only when visible. Play once, respect reduced motion and supply static alternatives. Keep the player free of decoration. Use accessible focus order, descriptive labels, captions, generous touch targets, adequate contrast, stable skeletons and compact low-data views. No invented student counts, reviews, dates or achievements.

## Daily live classroom

1. Assign a host and optional co-host. Schedule each occurrence with start, end, timezone, capacity and attendance requirement. Support one-off workshops, recurring sessions with individual exceptions and a recorded course with separate live Q&A. Check provider limits and cost before opening registration. Show the next date and offer a calendar download without a room URL or token.
2. Provision a private room per occurrence from the server. Protect creation against double clicks. Keep Daily credentials in server-only settings. Use a private room, expire it after the session and disable recording and automatic media storage for every role. Fail closed on setup errors. Never publish an unauthenticated meeting URL.
3. Before entry show scheduled time, waiting for trainer, live, reconnecting, ended, rescheduled or cancelled. A lobby checks audio output, network and device permissions. Permit listen-only entry with microphone and camera off. Avoid requiring camera access to watch.
4. Recheck role, identity, assignment or confirmed enrolment, class availability and time window at every join. Issue a short-lived token for one room and one participant with an opaque identifier. Keep it out of URLs, analytics, storage, browser history and logs. Hosts join through the console. Students stay in the member layout. Only assigned hosts can moderate or end for everyone.
5. Embed the call with Daily Prebuilt initially. Prioritise the presenter and screen share. Include chat, hand raise, leave and reconnect, and host controls to mute, remove and grant speaking rights. Plan audio-only fallback for limited bandwidth and device permission guidance for the installed PWA. Disable persistent chat exports by default.
6. Track actual joins and leaves through authenticated provider events. A click or issued token is insufficient proof. Validate signatures and freshness, deduplicate event IDs, reconcile missing or out-of-order events, and merge overlapping reconnect intervals per member. Store only session ID, member ID, timestamps, credited duration and status. No audio, video or transcript. Keep provider events out of public tables. If webhook access is unavailable use server-side meeting reports or flag attendance as awaiting review. Never silently award attendance.
7. An ended meeting closes access, releases devices, updates attendance and returns students to the lesson or history. A disconnect permits re-entry while eligible. A reschedule invalidates the old room and reminders. A cancellation or refund revokes access. Give staff a reason-required, audited attendance correction action.

Daily is approved for the design. Verify account readiness, domain, supported devices, participant quota, usage limits, billing, webhook access, secret rotation and a test room before enabling it. No Daily configuration was found in the local environment file. Daily documents a card requirement for webhooks. Do not add billing details or incur charges during development.

## Console workflow

Extend the existing wizard. Keep keyboard navigation, Back, draft persistence, inline validation, unsaved-change protection, conflict warnings and a final review. Let editors preview the student experience without creating an enrolment or marking attendance.

| Step | Inputs and validation |
| --- | --- |
| 1 · Course | Choose topic, title, summary, outcomes, level, prerequisites, instructor, cover, alt text and delivery mode. Support recorded, live and hybrid. |
| 2 · Curriculum | Add sections and ordered episodes. Paste a link or embed, preview, enter title, notes, objectives, captions and required status. Allow duplication and accessible move controls. Flag invalid and duplicate videos. |
| 3 · Materials | Upload and label files for the whole course or a specific lesson. Show progress, retry, replace, preview, file size and access rules. |
| 4 · Live | Show only if needed. Set trainer, dates, duration, capacity, lobby and participation settings. Test devices, check room readiness and enforce no recording. |
| 5 · Registration | Set free or paid, currency, fee, accepted methods with logos, instructions, seat cap, waitlist, registration dates, cancellation and refund terms. Lock accepted terms after registration. |
| 6 · Learning rules | Confirm release dates, optional prerequisites, access expiry, required lessons, attendance criteria and reminder choices. Describe consequences of revising a published course. |
| 7 · Review and publish | Preview desktop and mobile, flag missing media, files and room readiness. Save draft, publish, close registration, archive or duplicate as a new cohort. Avoid copying attendees or room secrets. |

After publication, show a roster with name and status search, waitlist order, capacity, payment review, progress and attendance. Show programme-level enrolment, starts, completions and attendance using unique counts and explicit denominators. Restrict payment data and exports to authorised staff. Audit who changed publication, finance, access or attendance, with timestamps and reasons. Keep bulk actions reversible where possible. Confirm cancellations, destructive changes and end-for-all actions.

**Role boundaries.** Owners and editors retain course management as allowed today. Assigned trainers get only their own teaching sessions and relevant student information. No automatic billing or full-console access. Audit how instructor accounts map to console roles before granting any new permission. Students only see their own history. Staff identities never enter the member dashboard. Anonymous visitors and verified ticket guests see public course data only.

## Data and integration contract

- Preserve public class IDs, current registration links, enrolments, payment history, fee snapshots and class revision checks. Use additive migrations and a tested rollback approach. Keep the old read path until new data and access checks are validated. Never modify historical migrations.
- Introduce stable curriculum, section and episode records, enrolment curriculum versions, resource metadata, instructor assignments, live occurrences, per-member lesson progress, attendance intervals, audit events and notification delivery records. Prefer existing tables where the semantics match. Unique keys cover progress per enrolment and lesson version, provider event IDs and reminder recipients per occurrence.
- Backfill a recorded class’s main YouTube URL as its first lesson and preserve the order of the current JSON modules. Flag duplicates and invalid links for manual review. Existing meeting links require explicit mapping to Daily before activation. Never turn an old URL into attendance or completion. Compare row counts, enrolment statuses, lesson ordering and visibility before cutover.
- Separate course availability from time-gated live access. Today `my_class_modules` relies on `available_classes.session_url`. This can hide preparation material until the call starts. Use distinct permissions for released lessons, resources, live join and historical records. Do not return meeting credentials or protected video IDs in the public catalogue.
- Each new table needs RLS, minimal grants, policies and database tests in the same migration set. Validate action inputs with Zod. Use server-side ownership and role checks, atomic operations, short-lived provider credentials and explicit denial for suspended or revoked accounts. Route webhooks through a dedicated verified endpoint under the existing proxy rules. No private caching or offline submissions.
- Extend the existing event-only inbox to member-specific class notifications. Cover waitlist movement, payment decisions, registration confirmations, released materials, upcoming sessions, start, reschedule and cancellation. Link directly to the relevant class. Honour channel preferences and separate transactional messages from marketing. Retry failed deliveries without replaying enrolment, payment or attendance actions.
- Provide an in-context help link for playback, wrong fees, missing materials and absent attendance credit. Pass a safe class reference only. Log operational errors without raw tokens, content links, private student records or payment references. Define retention and deletion rules before rollout, including account closure and required finance records.

## Build sequence and acceptance gates

| Milestone | Deliverable | Must pass before moving on |
| --- | --- | --- |
| 5A · Foundation | Course structure, role mapping, protected data and migration rehearsal | Existing classes, links, enrolments and payments survive. No anonymous or cross-member data exposure. |
| 5B · Recorded learning | Wizard curriculum, student home, player, progress, history and motion | A trainer publishes a test class. Two students can each resume independently on another device and complete in different orders. |
| 5C · Materials and access | Private files, enrolment decisions, waitlist, pricing and release rules | Concurrent final-seat claims resolve correctly. Expired downloads, rejected payments and revoked enrolments behave correctly. |
| 5D · Live classroom | Daily provisioning, lobby, embedded calls, moderation and attendance | One host and at least two learners join together. Listen-only, reconnect, cancellation and end-for-all work. Provider and storage checks show no recordings. |
| 5E · Release readiness | Home integration, notifications, attendance review, reporting, performance and accessibility | Run the full matrix below in isolated staging. Verify lint, type checks, tests, production build, SQL tests and GitHub checks for the authorised commit. Leave production rollout to the owner. |

### End-to-end test matrix

- Public visitor → selected topic → authentication → same class → explicit registration. Check cancelled sign-in, expired session, duplicate submit, stale class revision and public direct links.
- Exercise free, paid, waitlisted, admitted, declined, corrected, confirmed, cancelled, refunded, closed and archived paths. Verify controls, roster, payment state, notifications and access after each transition.
- Test student A, student B, unregistered member, suspended member, unauthenticated visitor, ticket guest, assigned and unassigned trainers, owner, editor and sales staff. Exercise direct URLs, file links, database policies and server actions as well as the UI.
- Play first, middle and last lessons. Test resume, replay, out-of-order saves, two devices, completion counts, hidden and optional content, changed curriculum, removed or private videos, malformed embed markup and unreliable networks.
- Download permitted materials, retry interrupted transfers, replace a file, try expired links, switch accounts and revoke access mid-session. Confirm no access via browser history, shared cache or a guessed object path.
- Live test early arrival, absent host, denied mic or camera, listen-only mode, screen share, chat, moderation, token expiry, reconnect, concurrent devices, removal, over-capacity, end and reschedule. Simulate delayed, missing and repeated events. Compare participant durations and verify no duplicate history entries.
- Check phone portrait and landscape, tablet, desktop, installed PWA, slow mobile data, keyboard-only navigation, screen readers, reduced motion and text zoom. Verify diagrams have useful alternatives and failures leave an actionable next step.
- Confirm no novelty animation blocks learning. Check inbox counts, reminder deduplication, email failures and retry. Check there are no recordings, exposed keys, unintended charges or synthetic records in production.

### Decisions before release

Agree the permitted file types and limits, content access period, paid reservation deadline, waitlist policy, refund policy, required attendance threshold and who can teach and correct attendance. Decide whether unlisted media is acceptable for each paid course. Keep certificates, graded assessments, learning streaks, personalised recommendations and public leaderboards outside the core release unless separately approved. Completion history must work on its own.

### Provider references

- [YouTube player parameters](https://developers.google.com/youtube/player_parameters#rel) and [unlisted video visibility](https://support.google.com/youtube/answer/157177)
- [Daily private meeting tokens](https://docs.daily.co/reference/rest-api/meeting-tokens), [rooms](https://docs.daily.co/reference/rest-api/rooms) and [webhooks](https://docs.daily.co/reference/rest-api/webhooks)
