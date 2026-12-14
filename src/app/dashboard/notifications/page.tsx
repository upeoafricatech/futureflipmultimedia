import { LocalTime } from "../local-time";
import { memberUpdates, reminderInbox } from "../schedule-data";
import { readReminder } from "../reminder-actions";
import { key } from "../reminders";
import { states } from "@/lib/customer-payments";
import { paymentInbox } from "@/lib/payment-inbox";
import { RefreshSchedule } from "@/components/live/refresh";
import { labels } from "@/lib/learning-inbox";
import { NotificationRow } from "./notification-row";
import { sessionTime } from "@/lib/programmes";
import Link from "next/link";
import { eventInbox } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Inbox } from "./inbox";

export const metadata = { title: "Notifications" };
const path = "/dashboard/notifications";

async function readPayment(id: string) {
  "use server";
  await requireUser(path);
  if (!z.uuid().safeParse(id).success) return false;
  const { data } = await (
    await createClient()
  ).rpc("read_payment_notification", { p_id: id });
  if (data) revalidatePath("/dashboard", "layout");
  return !!data;
}
async function readClass(id: string) {
  "use server";
  await requireUser(path);
  if (
    !z
      .string()
      .regex(/^[0-9a-f]{32}$/)
      .safeParse(id).success
  )
    return false;
  const db = await createClient();
  const { data } = await db.rpc("read_learning_update", { p_notice: id });
  if (data) revalidatePath("/dashboard", "layout");
  return !!data;
}
async function markRead(id: string, version: string) {
  "use server";
  const user = await requireUser(path);
  const result = z
    .object({ id: z.uuid(), version: z.iso.datetime({ offset: true }) })
    .safeParse({ id, version });
  if (!result.success) return false;
  const db = await createClient();
  const { error } = await db.from("event_reads").upsert({
    member_id: user.sub,
    event_id: result.data.id,
    version: result.data.version,
  });
  if (error) return false;
  revalidatePath("/dashboard", "layout");
  return true;
}

export default async function Notifications() {
  const user = await requireUser(path);
  const [events, updates, payments, reminders] = await Promise.all([
    eventInbox(user.sub).catch(() => null),
    memberUpdates(user.sub),
    paymentInbox().catch(() => null),
    reminderInbox(user.sub),
  ]);
  return (
    <Inbox events={events} markRead={markRead}>
      <RefreshSchedule />
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Reminders</h2>
          <Link
            href="/dashboard/schedule"
            className="py-3 text-sm font-semibold text-brand-700 hover:underline"
          >
            My schedule
          </Link>
        </div>
        {!reminders ? (
          <p role="alert">Reminders are unavailable.</p>
        ) : reminders.due.length ? (
          <ul className="divide-y divide-line overflow-hidden rounded-media border border-line bg-paper">
            {reminders.due.map((item) => (
              <NotificationRow
                key={key(item) + item.stamp}
                id={key(item)}
                localDate={item.time}
                version={new Date(item.stamp).toISOString()}
                title={item.title}
                unread={item.unread}
                kind={
                  item.kind === "vote" ? "Voting closes soon" : "Starting soon"
                }
                markReadAction={readReminder}
              >
                <p>
                  {item.detail} · <LocalTime value={item.time} />
                </p>
                <Link href={item.href} className="font-semibold text-brand-700">
                  View details
                </Link>
              </NotificationRow>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-body">No reminders due right now.</p>
        )}
      </section>
      {payments === null ? (
        <p role="alert">Payment updates are unavailable.</p>
      ) : (
        payments.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold">Payments</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-media border border-line bg-paper">
              {payments.map((p) => (
                <NotificationRow
                  key={p.id}
                  id={p.id}
                  version={p.stamp}
                  title={p.title}
                  kind={states[p.status]}
                  unread={p.unread}
                  markReadAction={readPayment}
                >
                  <p>
                    {p.code} · {sessionTime(p.stamp)}
                  </p>
                  {p.reason && <p>{p.reason}</p>}
                  <Link
                    href={"/dashboard/payments?code=" + p.code}
                    className="font-semibold text-brand-700"
                  >
                    View payment
                  </Link>
                </NotificationRow>
              ))}
            </ul>
          </section>
        )
      )}
      {!updates ? (
        <p role="alert">Class updates are unavailable. Refresh to retry.</p>
      ) : (
        updates.length > 0 && (
          <section>
            <h2 className="mb-3 flex min-h-11 items-center gap-2 text-lg font-semibold">
              Masterclasses
              {updates.some((u) => u.unread) && (
                <span className="rounded-pill bg-mic-gold px-3 py-1 text-xs text-stage">
                  {updates.filter((u) => u.unread).length} unread
                </span>
              )}
            </h2>
            <ul className="divide-y divide-line overflow-hidden rounded-media border border-line bg-paper">
              {updates.map((u) => (
                <NotificationRow
                  key={u.id}
                  id={u.id}
                  version={u.stamp}
                  title={u.title}
                  kind={labels[u.kind]}
                  unread={u.unread}
                  markReadAction={readClass}
                >
                  {u.starts && <p>{sessionTime(u.starts)}</p>}
                  <Link
                    className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
                    href={
                      "/dashboard/classes?session=" +
                      u.course +
                      (u.starts
                        ? "&tab=live"
                        : u.kind === "resource"
                          ? "&tab=resources"
                          : "")
                    }
                  >
                    {u.starts
                      ? "View live sessions"
                      : u.kind === "resource"
                        ? "View resources"
                        : "View class"}
                  </Link>
                </NotificationRow>
              ))}
            </ul>
          </section>
        )
      )}
    </Inbox>
  );
}
