"use client";
import { useState, useEffect, useTransition } from "react";
import { calendar } from "@/lib/calendar";
import { mapsUrl } from "@/components/events/utils";
import { resendMemberTicket } from "./resend";
import { CalendarPlus, MapPin, Mail } from "lucide-react";

export function TicketTools({
  id,
  start,
  end,
  venue,
  title,
  member,
  updated,
}: {
  id: string;
  start: string;
  end: string | null;
  venue: string | null;
  title: string;
  member?: boolean;
  updated?: boolean;
}) {
  const [clock, tick] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, run] = useTransition();
  useEffect(() => {
    const update = () => tick(Date.now());
    const first = setTimeout(update, 0);
    const interval = setInterval(update, 60000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);
  const minutes = clock ? Math.ceil((Date.parse(start) - clock) / 60000) : 0;
  const place =
    venue && !/to be announced|^online$|^tba$|https?:/i.test(venue)
      ? venue
      : null;
  const style =
    "inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-brand-700";
  return (
    <div className="my-4 space-y-3 rounded-xl bg-brand-50 p-4">
      {updated && (
        <p className="text-sm">
          The event listing was updated after booking. Check the latest time and
          venue above.
        </p>
      )}
      {minutes > 0 && (
        <strong>
          Starts in {minutes >= 1440 ? Math.floor(minutes / 1440) + "d " : ""}
          {Math.floor((minutes % 1440) / 60)}h {minutes % 60}m
        </strong>
      )}
      <div className="flex flex-wrap gap-2">
        <a
          className={style}
          download="futureflip.ics"
          href={calendar({ id, start, end, title, venue: place })}
        >
          <CalendarPlus size={16} />
          Add to calendar
        </a>
        {place && (
          <a
            className={style}
            href={mapsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={16} />
            Directions
          </a>
        )}
        {member && (
          <button
            className={style}
            disabled={busy}
            onClick={() =>
              run(async () => setMsg(await resendMemberTicket(id)))
            }
          >
            <Mail size={16} />
            {busy ? "Sending…" : "Resend ticket link"}
          </button>
        )}
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
