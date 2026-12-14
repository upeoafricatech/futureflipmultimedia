# Hosting a live masterclass

## Set up

Set `DAILY_API_KEY` on the Next.js server only. For local testing, use the ignored `.env.local` file and restart the FutureFlip web service. The existing Supabase service credential is also needed for attendance reports and participant removal. Keep these values out of client-side environment variables. A configured key enables the buttons. A successful room request confirms that the key actually works.

Check the Daily account's room limits and usage allowance before inviting learners. A capacity set on the class reserves an additional place in the room for the host. If no class limit is set, the provider limit still applies. FutureFlip does not configure billing, a webhook, recording storage or transcription.

## Schedule and join

1. In Console → Masterclasses, select **Live sessions** on any saved class. This works for a recorded class with a live discussion too. Schedule one date or up to twelve weekly dates in Freetown time (GMT). The scheduling editor or owner is the host. Cancel individual dates from the same screen. For a replacement date, cancel the old occurrence and schedule a new one.
2. For a new live-only class, use the curriculum wizard’s Live delivery option. Saving the class creates its first session. Set registration to Open or Closed before hosting. A draft is unavailable to learners.
3. Return to **Live sessions** up to ten minutes before the scheduled time. Choose **Start session** and join the call. Only this session's host can start or end it. Learners can enter after both the scheduled time and the host's arrival.
4. Confirmed learners use My learning → their class → **Live sessions**. The dashboard refreshes session state periodically. Camera and microphone start off. Use the in-call controls to change devices, raise a hand, chat or leave. The host can share their screen and moderate participants.
5. **Leave session** leaves the room open for reconnects. **End for everyone** expires the room. The scheduled end also expires the room. Session links in calendars contain no credentials.

## Attendance and privacy

FutureFlip matches opaque participant IDs to confirmed enrolments. Attendance comes from Daily meeting participant reports. A join request alone earns no credit. Overlapping connections are merged and time is clipped to the session window. The console shows individual attendance and learners see their own credited time in History.

Reports can lag. Leaving and ending trigger a report check. Returning to Live sessions after the scheduled end also checks for delayed data. Use **Refresh attendance** to retry. If no one returns after a disconnect, reconciliation may wait until the next visit. Missing reports are not proof of absence.

FutureFlip stores schedule and attendance metadata only. It does not store audio, video, transcripts or meeting tokens. A room expires automatically even if the hosting browser closes. Revoking access blocks new joins. The console also requests participant removal for refunds, cancellations, suspensions and archival. If Daily is unreachable, verify removal in the active room.

## Rehearsal

On a test class, verify the host lobby, a second signed-in learner, a denied unconfirmed member and a reconnect. End for everyone and compare the attendance report with History. Confirm no recording or transcript was created. Use separate authorised sessions and check the account's usage terms before connecting participants.
