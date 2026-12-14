import { getClaims } from "@/lib/auth";
import { Ticket, ArrowUpRight, Crown, Timer, Users } from "lucide-react";
import { availability, ticketPrice, tiers } from "@/lib/tickets";
import { createPublicClient } from "@/lib/console-supabase/server";
import { scheduleTime, type getEvent } from "@/lib/events";
import { formatEventWhen } from "@/components/events/utils";
import { sectionTitleClass } from "@/lib/typography";

export async function EventTickets({
  event: e,
}: {
  event: NonNullable<Awaited<ReturnType<typeof getEvent>>>;
}) {
  const tickets = tiers(e.ticket_tiers);
  if (!tickets.length) return null;
  const [user, { data, error }] = await Promise.all([
    getClaims(),
    createPublicClient().rpc("ticket_availability", { p_event: e.id }),
  ]);
  const now = scheduleTime();
  const closed =
    e.cancelled ||
    now >= Date.parse(e.registration_closes_at || e.ends_at || e.starts_at);
  return (
    <section id="tickets" className="scroll-mt-28">
      <h2 className={sectionTitleClass}>Choose a ticket</h2>
      <p className="mt-2 text-sm text-muted">
        {e.ticket_demo
          ? "Try checkout as a guest or member. No charge or admission."
          : "One ticket per member in each category."}
      </p>
      {!user && !e.ticket_demo && (
        <p className="mt-3 text-sm text-muted">
          <a
            className="font-semibold text-mic-gold underline underline-offset-4"
            href={
              "/signup?next=" +
              encodeURIComponent("/events/" + e.slug + "#tickets")
            }
          >
            Create an account
          </a>{" "}
          or{" "}
          <a
            className="font-semibold text-mic-gold underline underline-offset-4"
            href={
              "/login?next=" +
              encodeURIComponent("/events/" + e.slug + "#tickets")
            }
          >
            sign in
          </a>{" "}
          to book and download tickets.
        </p>
      )}
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {tickets.map((t) => {
          const Icon = /vip/i.test(t.name)
            ? Crown
            : /early/i.test(t.name)
              ? Timer
              : t.price === 0
                ? Users
                : Ticket;
          const count =
            data?.find((row) => row.tier_id === t.id)?.reserved ?? 0;
          const status = closed
            ? "Closed"
            : error
              ? "Unavailable"
              : availability(t, count, now);
          return (
            <div
              key={t.id}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-paper/15 bg-studio transition-colors hover:border-mic-gold/70"
            >
              <div
                aria-hidden
                className="absolute top-0 right-0 h-24 w-40 opacity-30 [background-image:radial-gradient(var(--paper)_1px,transparent_1px)] [background-size:12px_12px] [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)]"
              />
              <div className="relative grow p-5 sm:p-6">
                <h3 className="flex items-center gap-3 text-xl font-semibold">
                  <Icon aria-hidden className="size-6 shrink-0 text-mic-gold" />
                  {t.name}
                </h3>
                <p className="mt-3 max-w-sm text-base text-muted">
                  {t.description}
                </p>
                {t.opens && status === "Coming soon" && (
                  <p className="text-sm text-muted">
                    Opens {formatEventWhen(t.opens)}
                  </p>
                )}
                {t.closes && !status && (
                  <p className="text-sm text-muted">
                    Until {formatEventWhen(t.closes)}
                  </p>
                )}
              </div>
              <div className="relative mx-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-paper/30 py-5 before:absolute before:-left-8 before:top-0 before:size-6 before:-translate-y-1/2 before:rounded-full before:bg-night after:absolute after:-right-8 after:top-0 after:size-6 after:-translate-y-1/2 after:rounded-full after:bg-night">
                <strong className="text-xl tracking-tight">
                  {ticketPrice(t.price)}
                </strong>
                {status ? (
                  <span className="text-muted">{status}</span>
                ) : (
                  <a
                    aria-label={
                      "Choose " + t.name + (e.ticket_demo ? " demo ticket" : "")
                    }
                    className="inline-flex min-h-11 items-center gap-3 rounded-pill bg-mic-gold px-5 text-sm font-semibold text-night"
                    href={
                      e.ticket_demo && !user
                        ? "/events/" + e.slug + "/checkout?tier=" + t.id
                        : "/dashboard/tickets?event=" + e.slug + "&tier=" + t.id
                    }
                  >
                    {e.ticket_demo
                      ? "Choose ticket"
                      : t.price
                        ? "Buy ticket"
                        : "Get ticket"}
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
