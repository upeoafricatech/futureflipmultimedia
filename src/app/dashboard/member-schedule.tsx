import { requireUser } from "@/lib/auth";
import { RefreshSchedule } from "@/components/live/refresh";
import { agendaView, reminderInbox } from "./schedule-data";
import { Agenda } from "./agenda";
import { scheduleTime } from "@/lib/events";
import Link from "next/link";
import { Bell } from "lucide-react";
export async function MemberSchedule() {
  const user = await requireUser("/dashboard/schedule");
  const [view, inbox] = await Promise.all([
    agendaView(user.sub),
    reminderInbox(user.sub),
  ]);
  return (
    <section className="space-y-5">
      <RefreshSchedule />
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">My schedule</h1>
        <Link
          href="/dashboard/notifications"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
        >
          <Bell size={17} />
          Notifications
        </Link>
      </header>
      {view.agendaIncomplete && (
        <p role="alert">Some dates could not load. Refresh to try again.</p>
      )}
      {!inbox && (
        <p role="alert">Reminders are unavailable. Try refreshing the page.</p>
      )}
      <Agenda
        entries={view.agenda}
        settings={inbox?.settings ?? null}
        now={scheduleTime()}
      />
    </section>
  );
}
