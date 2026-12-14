"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { scheduleTime } from "@/lib/events";
import { agendaView, reminderInbox } from "./schedule-data";
import { key, choices } from "./reminders";

export async function setReminder(input: unknown) {
  const member = await requireUser("/dashboard/schedule");
  const parsed = z
    .object({
      kind: z.enum(["class", "event", "vote"]),
      target: z.uuid(),
      minutes: z
        .int()
        .refine((v) => v === 0 || choices.some((c) => c.minutes === v)),
      time: z.iso.datetime({ offset: true }),
    })
    .safeParse(input);
  if (!parsed.success) return false;
  const { kind, target, minutes, time } = parsed.data;
  if (
    minutes &&
    !(await agendaView(member.sub)).agenda.some(
      (e) =>
        !e.demo &&
        key(e) === key(parsed.data) &&
        e.time === time &&
        Date.parse(e.time) > scheduleTime(),
    )
  )
    return false;
  const db = await createClient();
  const table = db.from("schedule_reminders");
  const match = { kind, target, member_id: member.sub };
  const { error } = minutes
    ? await table.upsert({ ...match, minutes, read_for: null })
    : await table.delete().match(match);
  if (error) return false;
  revalidatePath("/dashboard", "layout");
  return true;
}
export async function readReminder(id: string, version: string) {
  const user = await requireUser("/dashboard/notifications");
  if (
    !z.string().max(50).safeParse(id).success ||
    !z.iso.datetime().safeParse(version).success
  )
    return false;
  const item = (await reminderInbox(user.sub))?.due.find(
    (r) => key(r) === id && r.stamp === Date.parse(version),
  );
  if (!item) return false;
  const { data } = await (
    await createClient()
  )
    .from("schedule_reminders")
    .update({ read_for: item.stamp })
    .match({
      member_id: user.sub,
      kind: item.kind,
      target: item.target,
      minutes: (Date.parse(item.time) - item.stamp) / 60000,
    })
    .select("target")
    .maybeSingle();
  if (data) revalidatePath("/dashboard", "layout");
  return !!data;
}
