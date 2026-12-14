import { EventPoster } from "./event-poster";
import { scheduleTime } from "@/lib/events";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Ticket } from "lucide-react";
import { getSchedule } from "@/lib/events";
import { publicMediaUrl } from "@/lib/constants";
import { eventState } from "@/lib/event-schedule";
import {
  dateBlock,
  formatEventWhen,
  modeLabel,
} from "@/components/events/utils";
import { sectionTitleClass } from "@/lib/typography";

export async function EventSchedule({
  compact = false,
}: {
  compact?: boolean;
}) {
  const events = await getSchedule().catch(() => null);
  if (!events)
    return compact ? null : (
      <p role="alert" className="py-12 text-center text-paper">
        Unable to load the schedule. Please try again.
      </p>
    );
  const now = scheduleTime();
  const upcoming = events.filter(
    (e) => eventState({ ...e, cancelled: false }, now) !== "Past",
  );
  const past = events
    .filter((e) => eventState({ ...e, cancelled: false }, now) === "Past")
    .reverse();
  if (compact && !upcoming.length) return null;
  function list(rows: NonNullable<typeof events>) {
    return (
      <ul className="mt-5 divide-y divide-paper/15 border-y border-paper/15">
        {rows.map((e) => {
          const date = e.starts_at ? dateBlock(e.starts_at) : null,
            cover = publicMediaUrl(e.cover_path);
          return (
            <li key={e.id}>
              {e.ticket_demo && !compact && (
                <Link
                  href={"/events/" + e.slug}
                  className="mx-auto mt-6 block max-w-4xl"
                >
                  <EventPoster />
                </Link>
              )}
              <Link
                className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 py-6 sm:gap-7 md:grid-cols-[5rem_10rem_minmax(0,1fr)_auto]"
                href={"/events/" + e.slug}
              >
                {date && e.starts_at ? (
                  <time
                    dateTime={e.starts_at}
                    className="text-center text-sm font-semibold uppercase text-mic-gold"
                  >
                    {date.month}
                    <span className="block text-3xl text-paper md:text-5xl">
                      {date.day}
                    </span>
                  </time>
                ) : (
                  <CalendarDays
                    aria-hidden
                    className="mx-auto size-8 text-mic-gold"
                  />
                )}
                <div className="hidden aspect-video items-center justify-center overflow-hidden rounded-media bg-studio md:flex">
                  {e.ticket_demo ? (
                    <Ticket className="size-9 text-mic-gold" />
                  ) : cover ? (
                    <Image
                      width={320}
                      height={180}
                      src={cover}
                      alt=""
                      className="size-full object-cover transition-transform motion-safe:group-hover:scale-105"
                    />
                  ) : (
                    <CalendarDays className="size-8 text-mic-gold" />
                  )}
                </div>
                <div className="min-w-0 wrap-anywhere">
                  <p className="text-sm font-medium text-mic-gold">
                    {e.cancelled
                      ? "Cancelled"
                      : e.category || modeLabel(e.mode)}
                    {eventState(e, now) === "In progress"
                      ? " · In progress"
                      : ""}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold group-hover:text-mic-gold md:text-3xl">
                    {e.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted md:text-base">
                    {formatEventWhen(e.starts_at, e.ends_at)}
                    {e.venue ? " · " + e.venue : ""}
                  </p>
                </div>
                <ArrowUpRight aria-hidden className="size-5 text-mic-gold" />
              </Link>
              {e.ticket_demo &&
                !e.cancelled &&
                eventState(e, now) !== "Past" && (
                  <Link
                    className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-mic-gold px-5 font-semibold text-stage"
                    href={"/events/" + e.slug + "#tickets"}
                  >
                    <Ticket size={18} />
                    Get demo tickets
                  </Link>
                )}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <section className="mx-auto max-w-[var(--content-max)] px-4 py-12 text-paper md:px-6 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={sectionTitleClass}>Upcoming events</h2>
        {compact && (
          <Link className="text-mic-gold" href="/events">
            All events →
          </Link>
        )}
      </div>
      {upcoming.length ? (
        list(compact ? upcoming.slice(0, 3) : upcoming)
      ) : (
        <div className="mt-6 space-y-4 border-t border-paper/15 pt-6">
          <p className="text-muted">No upcoming events have been announced.</p>
          <Link
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-mic-gold px-5 font-medium text-night"
            href="/dashboard/notifications"
          >
            Get event updates <ArrowUpRight className="size-4" />
          </Link>
        </div>
      )}
      {!compact && past.length > 0 && (
        <div className="mt-14">
          <h2 className={sectionTitleClass}>Past events</h2>
          {list(past)}
        </div>
      )}
    </section>
  );
}
