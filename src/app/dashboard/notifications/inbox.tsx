import Link from "next/link";
import {
  ArrowUpRight,
  BellCheck,
  CalendarDays,
  MapPin,
  Settings2,
} from "lucide-react";
import { formatEventWhen } from "@/components/events/utils";
import { rowLayout } from "./layout-styles";
import type { eventInbox } from "@/lib/events";
import { NotificationRow } from "./notification-row";

type Notice = Pick<
  Awaited<ReturnType<typeof eventInbox>>[number],
  | "id"
  | "slug"
  | "title"
  | "summary"
  | "unread"
  | "cancelled"
  | "changed"
  | "starts_at"
  | "ends_at"
  | "venue"
  | "updated_at"
>;
export function Inbox({
  events,
  markRead,
  children,
}: {
  children?: React.ReactNode;
  events: Notice[] | null;
  markRead: (id: string, version: string) => Promise<boolean>;
}) {
  const unread = events?.filter((e) => e.unread) ?? [];
  // Keep the expanded item in place when its read status changes.
  const ordered = events
    ?.slice()
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">Notifications</h1>
        <Link
          href="/dashboard/profile?tab=preferences"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
        >
          <Settings2 size={18} />
          Email preferences
        </Link>
      </header>
      {children}
      <section aria-labelledby="updates">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
          <h2
            id="updates"
            className="flex flex-wrap items-center gap-2 text-lg font-semibold"
          >
            Event updates
            {events && (
              <span
                role="status"
                className={
                  unread.length
                    ? "rounded-full bg-mic-gold px-3 py-1 text-xs text-stage"
                    : "text-sm font-medium text-body"
                }
              >
                {unread.length ? unread.length + " unread" : "All caught up"}
              </span>
            )}
          </h2>
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            All events
            <ArrowUpRight size={16} />
          </Link>
        </div>
        {!events ? (
          <p
            role="alert"
            className="rounded-media border border-line bg-paper p-6"
          >
            Event updates are unavailable.{" "}
            <Link
              className="font-semibold underline"
              href="/dashboard/notifications"
            >
              Try again
            </Link>
          </p>
        ) : !events.length ? (
          <div className="rounded-media border border-line bg-paper px-5 py-10 text-center">
            <BellCheck className="mx-auto mb-3 text-brand-700" size={32} />
            <p className="font-semibold">No event updates yet</p>
            <p className="mt-1 text-sm text-body">
              New events and schedule changes will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-media border border-line bg-paper">
            <div
              aria-hidden
              className={
                rowLayout +
                " hidden border-b border-line bg-surface-2 py-3 text-xs font-semibold tracking-wide text-body sm:grid"
              }
            >
              <span>Notification</span>
              <span>Updated</span>
              <span>Status</span>
            </div>
            <ul className="divide-y divide-line">
              {ordered?.map((e) => (
                <NotificationRow
                  key={e.id + e.updated_at}
                  id={e.id}
                  version={e.updated_at}
                  title={e.title}
                  unread={e.unread}
                  kind={
                    e.cancelled
                      ? "Event cancelled"
                      : e.changed
                        ? "Schedule updated"
                        : e.unread
                          ? "New event"
                          : "Event"
                  }
                  markReadAction={markRead}
                >
                  {e.summary && (
                    <p className="max-w-prose whitespace-pre-line leading-relaxed">
                      {e.summary}
                    </p>
                  )}
                  <p className="flex items-start gap-2 text-sm">
                    <CalendarDays className="mt-0.5 size-4 shrink-0" />
                    {formatEventWhen(e.starts_at, e.ends_at)}
                  </p>
                  {e.venue && (
                    <p className="flex items-start gap-2 text-sm">
                      <MapPin className="mt-0.5 size-4 shrink-0" />
                      {e.venue}
                    </p>
                  )}
                  <a
                    href={"/events/" + e.slug}
                    className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700 hover:underline"
                  >
                    View event
                    <ArrowUpRight size={16} />
                  </a>
                </NotificationRow>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
