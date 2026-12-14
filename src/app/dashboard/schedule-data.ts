import { learningInbox } from "@/lib/learning-inbox";
import { classNotices } from "./reminders";
import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { eventInbox, scheduleTime } from "@/lib/events";
import { publicRounds } from "@/lib/voting-server";
import { memberTickets } from "@/lib/member-tickets";
import { schedule } from "@/lib/live";
import { buildHome } from "./overview";
import { reminderState } from "./reminders";
export const memberAgenda = cache(async (member: string) => {
  const db = await createClient();
  const [classes, registrations, rounds, votes, tickets, events, live] =
    await Promise.all([
      db.rpc("available_classes"),
      db.from("enrollments").select("class_id,status").eq("member_id", member),
      publicRounds().catch(() => null),
      db
        .from("votes")
        .select("round_id,status,contestant_id")
        .eq("voter_id", member)
        .order("created_at", { ascending: false }),
      memberTickets(member).catch(() => null),
      eventInbox(member).catch(() => null),
      db.rpc("live_schedule", { p_class: null, p_editor: false }),
    ]);
  return {
    classes: classes.data,
    registrations: registrations.data,
    rounds,
    votes: votes.data,
    tickets,
    events,
    schedule: schedule.safeParse(live.data).data ?? [],
    liveUnavailable: !!live.error,
    now: scheduleTime(),
  };
});
export const agendaView = cache(async (member: string) =>
  buildHome(await memberAgenda(member)),
);
export const reminderInbox = cache(async (member: string) => {
  const db = await createClient();
  const { data, error } = await db
    .from("schedule_reminders")
    .select("kind,target,minutes,read_for")
    .eq("member_id", member);
  if (error) return null;
  const view = data.length ? await agendaView(member) : null;
  return {
    settings: data,
    ...reminderState(view?.agenda ?? [], data, scheduleTime()),
  };
});

export const memberUpdates = cache(async (member: string) => {
  const [updates, reminders] = await Promise.all([
    learningInbox().catch(() => null),
    reminderInbox(member),
  ]);
  return updates && reminders ? classNotices(updates, reminders.due) : updates;
});
