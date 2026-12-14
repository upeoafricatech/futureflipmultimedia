"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarDays,
  CalendarPlus,
  ArrowRight,
  Clock3,
} from "lucide-react";
import { calendar } from "@/lib/calendar";
import { useLocalZone, LocalTime } from "./local-time";
import { choices, key, type Setting } from "./reminders";
import { setReminder } from "./reminder-actions";
import type { Entry } from "./overview";
const filters = ["All", "My bookings", "Events", "Voting", "Reminders"];
function ScheduleRow({
  item,
  minutes,
  now,
  zone,
  disabled,
}: {
  item: Entry;
  minutes: number;
  now: number;
  zone: string;
  disabled: boolean;
}) {
  const [pending, run] = useTransition();
  const [message, update] = useState("");
  const start = new Date(item.time);
  const ahead = start.getTime() > now;
  const ticket = item.href.startsWith("/dashboard/tickets");
  const action = ticket
    ? "View ticket"
    : item.kind === "class"
      ? item.detail === "Live now"
        ? "Join class"
        : "View class"
      : item.kind === "vote"
        ? "View ballot"
        : "View event";
  const date = (options: Intl.DateTimeFormatOptions) =>
    start.toLocaleString("en-GB", { ...options, timeZone: zone });
  return (
    <li className="grid min-w-0 gap-x-4 gap-y-4 p-4 sm:p-5 xl:grid-cols-[1fr_auto] xl:items-center">
      <div className="flex min-w-0 items-start gap-3 sm:gap-5">
        <div className="grid w-16 shrink-0 justify-items-center rounded-xl bg-brand-50 py-3 font-semibold text-brand-700">
          <span className="text-xs uppercase tracking-wider">
            {date({ month: "short" })}
          </span>
          <span className="text-2xl">{date({ day: "numeric" })}</span>
        </div>
        <div className="min-w-0 space-y-1 wrap-anywhere">
          <p className="text-xs font-semibold text-brand-700">{item.detail}</p>
          <h2 className="text-lg font-semibold">{item.title}</h2>
          <LocalTime value={item.time} />
          {item.venue && <p className="text-sm text-body">{item.venue}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 xl:max-w-xs xl:justify-end">
        {ahead && !item.demo && (
          <>
            <label
              className={
                "flex min-h-11 w-full min-w-0 items-center gap-2 rounded-control border px-3 text-sm font-medium " +
                (minutes
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-line")
              }
            >
              <Bell size={16} aria-hidden />
              <select
                aria-label={"Remind me about " + item.title}
                disabled={disabled || pending}
                className="min-h-11 min-w-0 flex-1 cursor-pointer bg-transparent"
                value={minutes}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  update("");
                  run(async () => {
                    try {
                      if (
                        await setReminder({
                          kind: item.kind,
                          target: item.target,
                          time: item.time,
                          minutes: value,
                        })
                      ) {
                        update(value ? "Reminder saved" : "Reminder off");
                        return;
                      }
                    } catch {}
                    update("Could not save. Refresh and try again.");
                  });
                }}
              >
                <option value={0}>Reminder off</option>
                {choices.map((c) => (
                  <option key={c.minutes} value={c.minutes}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            {(pending || message) && (
              <p role="status" className="w-full text-sm text-body">
                {pending ? "Saving…" : message}
              </p>
            )}
            <a
              download="futureflip.ics"
              href={calendar({
                id: item.target,
                title:
                  item.kind === "vote"
                    ? "Voting closes · " + item.title
                    : item.title,
                start: item.time,
                end: item.end ?? null,
                venue: item.kind === "class" ? undefined : (item.venue ?? null),
                minutes,
              })}
              className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-brand-700 hover:underline"
            >
              <CalendarPlus size={16} />
              Add to calendar
            </a>
          </>
        )}
        <Link
          href={item.href}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-mic-gold px-4 text-sm font-semibold text-night hover:brightness-95"
        >
          {action}
          <ArrowRight size={16} />
        </Link>
      </div>
    </li>
  );
}
export function Agenda({
  entries,
  settings,
  now,
}: {
  entries: Entry[];
  settings: Setting[] | null;
  now: number;
}) {
  const [filter, choose] = useState("All");
  const zone = useLocalZone();
  const saved = new Map(settings?.map((s) => [key(s), s.minutes]));
  const visible = entries.filter(
    (e) =>
      filter === "All" ||
      (filter === "My bookings" &&
        (e.kind === "class" || e.href.startsWith("/dashboard/tickets"))) ||
      (filter === "Events" && e.kind === "event") ||
      (filter === "Voting" && e.kind === "vote") ||
      (filter === "Reminders" &&
        saved.has(key(e)) &&
        !e.demo &&
        Date.parse(e.time) > now),
  );
  return (
    <>
      <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1.5">
        {filters.map((f) => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => choose(f)}
            className="min-h-11 cursor-pointer rounded-control px-4 text-sm font-medium hover:bg-brand-50 aria-pressed:bg-brand-700 aria-pressed:text-white"
          >
            {f}
          </button>
        ))}
      </div>
      <div className="flex items-start gap-2 text-sm text-body">
        <Clock3 className="mt-0.5 shrink-0" size={16} />
        <p>
          Times shown in {zone.replaceAll("_", " ")}. Reminders appear in
          Notifications. Add a date to your calendar for alerts outside
          FutureFlip. If a date changes, download it again.
        </p>
      </div>
      {visible.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-media border border-line bg-white">
          {visible.map((e) => (
            <ScheduleRow
              key={key(e)}
              item={e}
              now={now}
              zone={zone}
              disabled={!settings}
              minutes={saved.get(key(e)) ?? 0}
            />
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-3 rounded-media border border-line bg-white p-8 text-center">
          <CalendarDays
            className="rounded-full bg-brand-50 p-4 text-brand-700"
            size={64}
          />
          <h2 className="text-xl font-semibold">
            {filter === "Reminders"
              ? "No reminders set"
              : "No upcoming dates here"}
          </h2>
          {filter === "All" ? (
            <Link className="py-3 font-semibold text-brand-700" href="/events">
              Explore events
            </Link>
          ) : (
            <button
              className="min-h-11 cursor-pointer font-semibold text-brand-700"
              onClick={() => choose("All")}
            >
              Show all dates
            </button>
          )}
        </div>
      )}
    </>
  );
}
