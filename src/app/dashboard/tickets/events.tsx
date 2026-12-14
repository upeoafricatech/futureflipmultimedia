import { createPublicClient } from "@/lib/console-supabase/server";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { publicMediaUrl } from "@/lib/constants";
import { getSchedule, scheduleTime } from "@/lib/events";
import { eventState } from "@/lib/event-schedule";
import { formatEventWhen } from "@/components/events/utils";
import { tiers, ticketVenue, ticketPrice, availability } from "@/lib/tickets";
import type { MemberTicket } from "@/lib/member-tickets";

export async function TicketEvents({ tickets }: { tickets: MemberTicket[] }) {
  const now = scheduleTime();
  const db = createPublicClient();
  const events = (await getSchedule()).filter(
    (e) => !e.cancelled && eventState(e, now) !== "Past",
  );
  return (
    <section id="events" className="max-w-5xl scroll-mt-28 space-y-4">
      <h2 className="text-xl font-semibold">Events</h2>
      {!events.length && (
        <p className="rounded-lg border border-line bg-white p-5 text-body">
          No upcoming events yet. Check back for new dates.
        </p>
      )}
      {events.map(async (e) => {
        const image = publicMediaUrl(e.cover_path);
        const options = tiers(e.ticket_tiers);
        const closed =
          e.starts_at &&
          Date.parse(e.registration_closes_at || e.ends_at || e.starts_at) <=
            now;
        const stock =
          e.starts_at && options.length && !closed
            ? await db.rpc("ticket_availability", { p_event: e.id })
            : null;
        return (
          <article
            key={e.id}
            className="overflow-hidden rounded-lg border border-line bg-white sm:flex"
          >
            <div className="relative min-h-32 shrink-0 bg-night sm:w-40">
              <Image
                src={image || "/images/heroes/home.jpg"}
                unoptimized={!!image?.startsWith("http")}
                alt=""
                fill
                sizes="(min-width:640px) 160px,100vw"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-3 p-5 wrap-anywhere">
              <h3 className="text-lg font-semibold">{e.title}</h3>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-body">
                <span className="flex items-center gap-2">
                  <CalendarDays
                    aria-hidden
                    size={17}
                    className="shrink-0 text-brand-700"
                  />
                  {formatEventWhen(e.starts_at, e.ends_at)}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin
                    aria-hidden
                    size={17}
                    className="shrink-0 text-brand-700"
                  />
                  {ticketVenue(e)}
                </span>
              </div>
              {e.ticket_demo && (
                <p className="text-sm font-semibold text-brand-700">
                  Demo only · No charge or admission
                </p>
              )}
              {!e.starts_at || !options.length ? (
                <p className="text-sm text-body">Tickets to be announced</p>
              ) : (
                options.map((t) => {
                  const owned =
                    !e.ticket_demo &&
                    tickets.find(
                      (p) =>
                        p.event_id === e.id &&
                        p.tier_id === t.id &&
                        p.state !== "rejected",
                    );
                  const status = closed
                    ? "Sales ended"
                    : stock?.error
                      ? "Unavailable"
                      : availability(
                          t,
                          stock?.data?.find((row) => row.tier_id === t.id)
                            ?.reserved ?? 0,
                          now,
                        );
                  return (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3"
                    >
                      <span className="font-medium">
                        {t.name} · {ticketPrice(t.price)}
                      </span>
                      {!owned && status ? (
                        <span className="text-sm text-body">{status}</span>
                      ) : (
                        <Link
                          href={
                            owned
                              ? "/dashboard/tickets?ticket=" + owned.id
                              : "/dashboard/tickets?event=" +
                                e.slug +
                                "&tier=" +
                                t.id
                          }
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mic-gold px-5 text-sm font-semibold text-night hover:brightness-95"
                        >
                          <Ticket aria-hidden size={17} />
                          {owned
                            ? owned.state === "pending"
                              ? "Resume checkout"
                              : owned.state === "review"
                                ? "View status"
                                : "View ticket"
                            : e.ticket_demo
                              ? "Try demo"
                              : t.price
                                ? "Buy ticket"
                                : "Claim free ticket"}
                        </Link>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
