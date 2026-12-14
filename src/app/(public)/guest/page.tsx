import { ticketCheckoutMethods } from "@/lib/tickets";
import { checkoutMode } from "@/lib/ticket-gateway";
import { HostedPanel } from "@/components/billing/HostedPanel";
import { PaymentPanel } from "@/components/billing/PaymentPanel";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getClaims } from "@/lib/auth";
import { guestHistory, sessionDigest, type GuestHistory } from "@/lib/guest";
import { publicRounds } from "@/lib/voting-server";
import { phase } from "@/lib/voting";
import { getEvent, scheduleTime } from "@/lib/events";
import { createPublicClient } from "@/lib/console-supabase/server";
import {
  availability,
  tiers,
  ticketPrice,
  ticketReference,
} from "@/lib/tickets";
import { ticketStatus } from "@/lib/ticket-status";
import { formatEventWhen } from "@/components/events/utils";
import { Confirmation } from "@/app/dashboard/votes/confirm";
import { Receipt } from "@/app/dashboard/tickets/receipt";
import { Access, Booking, SendTicket } from "./forms";
import { leave } from "./actions";
export const metadata = {
  title: "Guest orders and payments",
  robots: { index: false, follow: false },
};
const card =
  "space-y-4 rounded-media bg-paper p-5 text-night wrap-anywhere sm:p-8";
const link = "font-semibold text-brand-700 underline underline-offset-4";
const query = z.object({
  checkout: z.uuid().optional(),
  round: z.uuid().optional(),
  pick: z.uuid().optional(),
  event: z
    .string()
    .regex(/^[a-z0-9-]{1,100}$/)
    .optional(),
  tier: z.uuid().optional(),
  order: z
    .string()
    .regex(/^FF-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/)
    .optional(),
  mail: z.literal("failed").optional(),
});
export default async function Guest({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const { data: q } = query.safeParse(await searchParams);
  if (!q) redirect("/guest");
  const next = q.event
    ? "/dashboard/tickets?event=" + q.event + "&tier=" + (q.tier ?? "")
    : q.round
      ? "/dashboard/votes?round=" + q.round + (q.pick ? "&pick=" + q.pick : "")
      : null;
  if (next && (await getClaims())) redirect(next);
  const h = await guestHistory();
  const token = h ? await sessionDigest() : null;
  const mode = h && (q.event || q.round) ? await checkoutMode(true) : null;
  const event = q.event ? await getEvent(q.event) : null;
  const tier = event && tiers(event.ticket_tiers).find((t) => t.id === q.tier);
  const round = q.round
    ? (await publicRounds())?.find((r) => r.id === q.round)
    : null;
  const vote = h?.votes.find((v) => v.round === q.round);
  const choice = round?.choices.find((c) => c.id === (vote?.pick ?? q.pick));
  const stock =
    event && tier
      ? await createPublicClient().rpc("ticket_availability", {
          p_event: event.id,
        })
      : null;
  const closed =
    event &&
    tier &&
    (!stock?.data ||
      !event.starts_at ||
      event.cancelled ||
      scheduleTime() >=
        Date.parse(
          event.registration_closes_at || event.ends_at || event.starts_at,
        ) ||
      availability(
        tier,
        stock.data.find((s) => s.tier_id === tier.id)?.reserved ?? 0,
        scheduleTime(),
      ));
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-10 text-paper">
      <h1 className="text-3xl font-semibold">
        {q.event
          ? "Guest checkout"
          : q.round
            ? "My vote"
            : "Guest orders and payments"}
      </h1>
      {h && (
        <form
          action={leave}
          className="flex flex-wrap justify-between gap-3 text-sm wrap-anywhere"
        >
          <span>{h.email}</span>
          <a href="#payments" className="underline">
            My payments
          </a>
          <button className="underline">End guest session</button>
        </form>
      )}
      {token && <HostedPanel buyer={{ token }} checkout={q.checkout} />}
      <section className={card}>
        {q.event &&
          (event && tier ? (
            <>
              <h2 className="text-xl font-semibold">{event.title}</h2>
              <p>
                {formatEventWhen(event.starts_at, event.ends_at)} ·{" "}
                {event.venue || "Online"}
              </p>
              <p className="flex justify-between gap-3 border-y border-line py-4 font-semibold">
                <span>1 × {tier.name}</span>
                {ticketPrice(tier.price)}
              </p>
              {event.ticket_demo && <p>Demo only. No charge or admission.</p>}
              {closed ? (
                <p>
                  {typeof closed === "string" ? closed : "Booking unavailable"}
                </p>
              ) : (
                h && (
                  <Booking
                    key={tier.id}
                    event={event.id}
                    tier={tier.id}
                    price={tier.price}
                    demo={event.ticket_demo}
                    sandbox={mode === "sandbox"}
                    methods={ticketCheckoutMethods(
                      event.ticket_methods,
                      event.ticket_demo,
                      !!mode,
                    )}
                    instructions={event.ticket_instructions}
                  />
                )
              )}
              <Link
                className={link}
                href={"/events/" + event.slug + "#tickets"}
              >
                Change ticket
              </Link>
            </>
          ) : (
            <p>Ticket unavailable.</p>
          ))}
        {q.round && (
          <>
            <h2 className="text-xl font-semibold">
              {round?.title ?? "Round unavailable"}
            </h2>
            {!h && choice && <p>Vote for {choice.name}</p>}
            {h &&
              (vote && vote.status !== "rejected" ? (
                <p role="status">
                  {vote.artist} ·{" "}
                  {vote.status === "unfulfilled"
                    ? "Payment received · Vote not counted"
                    : vote.status === "pending"
                      ? vote.method === "Monime"
                        ? "Awaiting Monime confirmation"
                        : "Payment under review"
                      : vote.status === "refunded"
                        ? "Vote refunded"
                        : "Vote counted"}
                </p>
              ) : round && phase(round) === "Open" && choice?.photo ? (
                <Confirmation
                  mode={round.currency === "SLE" ? mode : null}
                  guest
                  key={choice.id}
                  round={round}
                  choice={choice}
                />
              ) : (
                <Link href="/vote" className={link}>
                  View available rounds
                </Link>
              ))}
          </>
        )}
        {!h ? (
          <>
            {!next && (
              <p>
                Verify the email you used to retrieve your tickets, votes and
                payment receipts.
              </p>
            )}
            <Access />
            {next && (
              <Link
                className={"block " + link}
                href={"/login?next=" + encodeURIComponent(next)}
              >
                Sign in as a member
              </Link>
            )}
          </>
        ) : (
          !next && (
            <div className="flex justify-between gap-3">
              <Link className={link} href="/events">
                Browse events
              </Link>
              <Link className={link} href="/vote">
                Voting rounds
              </Link>
            </div>
          )
        )}
      </section>
      {q.mail && (
        <p role="alert">
          Your order is saved. Email delivery failed. Download your ticket here
          or return with the same email.
        </p>
      )}
      {h && <History history={h} order={q.order} />}
      {h && (
        <section className={card + " scroll-mt-28"} id="payments">
          <h2 className="text-2xl font-semibold">My payments</h2>
          <PaymentPanel guest />
        </section>
      )}
    </div>
  );
}
function History({
  history: h,
  order,
}: {
  history: GuestHistory;
  order?: string;
}) {
  const tickets = [
    ...h.tickets.map((t) => ({ ...t, demo: false as const })),
    ...h.samples.map((t) => ({ ...t, demo: true as const })),
  ].sort(
    (a, b) =>
      Number(ticketReference(b.id) === order) -
      Number(ticketReference(a.id) === order),
  );
  return (
    <>
      <section className={card}>
        <h2 className="text-xl font-semibold">My tickets</h2>
        {!tickets.length && <p>No guest tickets yet.</p>}
        {tickets.map((t) => {
          const demo = t.demo || t.preview === true;
          const status = !t.demo
            ? ticketStatus(
                t.state,
                {
                  starts_at: t.starts,
                  ends_at: t.ends,
                  cancelled: t.cancelled,
                },
                t.listed,
                scheduleTime(),
              )
            : { label: "Demo · No admission", active: true, ended: false };
          const when = formatEventWhen(t.starts, t.ends);
          return (
            <details
              key={t.id}
              open={ticketReference(t.id) === order}
              className="border-t border-line pt-4"
            >
              <summary className="cursor-pointer font-semibold">
                {t.title} · {t.tier}
                <span className="block text-sm text-brand-700">
                  {!t.demo && t.state === "rejected" && t.issued
                    ? "Refunded"
                    : demo && t.issued
                      ? "Demo · No admission"
                      : status.label}{" "}
                  · {ticketReference(t.id)}
                </span>
              </summary>
              <p className="my-3">
                {when} · {t.venue || "Online"} · {ticketPrice(t.price)}
              </p>
              {!t.demo &&
                t.state === "rejected" &&
                t.slug &&
                t.listed &&
                !t.cancelled &&
                !status.ended && (
                  <Link
                    className={link}
                    href={"/guest?event=" + t.slug + "&tier=" + t.tierId}
                  >
                    Try payment again
                  </Link>
                )}
              {status.active && t.issued && (
                <>
                  <Receipt
                    ticket={{
                      id: t.id,
                      title: t.title,
                      holder: t.holder,
                      tier: t.tier,
                      when,
                      issued: formatEventWhen(t.issued),
                      venue: t.venue || "Online",
                      total: ticketPrice(t.price),
                      demo,
                      used: false,
                    }}
                  />
                  <SendTicket id={t.id} />
                </>
              )}
            </details>
          );
        })}
      </section>
      <section className={card}>
        <h2 className="text-xl font-semibold">My votes</h2>
        {!h.votes.length && <p>No guest votes yet.</p>}
        {h.votes.map((v) => (
          <div key={v.round} className="border-t border-line pt-4">
            <h3 className="font-semibold">
              {v.artist} · {v.title}
            </h3>
            <p>{formatEventWhen(v.created)}</p>
            <p>
              {v.status === "counted"
                ? "Vote counted"
                : v.status === "unfulfilled"
                  ? "Payment received · Vote not counted"
                  : v.status === "pending"
                    ? v.method === "Monime"
                      ? "Awaiting Monime confirmation"
                      : "Payment under review"
                    : v.status === "refunded"
                      ? "Vote refunded"
                      : v.method === "Monime"
                        ? "Checkout closed"
                        : "Payment declined"}
            </p>
            {v.status === "rejected" && (
              <Link
                className={link}
                href={"/guest?round=" + v.round + "&pick=" + v.pick}
              >
                Review payment
              </Link>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
