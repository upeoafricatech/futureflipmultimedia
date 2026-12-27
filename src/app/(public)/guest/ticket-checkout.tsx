import { offlineOptions } from "@/lib/offline-server";
import Link from "next/link";
import { BadgeCheck, CalendarDays, MapPin, Ticket } from "lucide-react";
import { getEvent, scheduleTime } from "@/lib/events";
import { createPublicClient } from "@/lib/console-supabase/server";
import { checkoutOptions } from "@/lib/ticket-gateway";
import {
  availability,
  ticketCheckoutMethods,
  ticketPrice,
  ticketReference,
  ticketVenue,
  tiers,
} from "@/lib/tickets";
import { formatEventWhen } from "@/components/events/utils";
import type { GuestHistory } from "@/lib/guest";
import { Access, Booking } from "./forms";
import { leave } from "./actions";

export async function GuestTicketCheckout({
  slug,
  tierId,
  guest,
  next,
}: {
  slug: string;
  tierId?: string;
  guest: GuestHistory | null;
  next: string;
}) {
  const event = await getEvent(slug);
  const tier = tiers(event?.ticket_tiers).find((t) => t.id === tierId);
  const back = event ? "/events/" + event.slug + "#tickets" : "/events";
  const link =
    "inline-flex min-h-11 items-center font-semibold text-brand-700 underline underline-offset-4";
  if (!event || !tier)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <section className="rounded-media bg-paper p-6 text-night">
          <h1 className="text-xl font-semibold">Ticket unavailable</h1>
          <Link className={link} href={back}>
            Choose another ticket
          </Link>
        </section>
      </div>
    );
  const existing =
    !event.ticket_demo &&
    guest?.tickets.find(
      (t) => t.slug === slug && t.tierId === tier.id && t.state !== "rejected",
    );
  const [stock, mode] = await Promise.all([
    createPublicClient().rpc("ticket_availability", { p_event: event.id }),
    guest && tier.price > 0 && !event.ticket_demo
      ? checkoutOptions(true).catch(() => null)
      : null,
  ]);
  const offline =
    guest && tier.price > 0 && !event.ticket_demo
      ? await offlineOptions()
      : null;
  const methods = ticketCheckoutMethods(
    event.ticket_methods,
    event.ticket_demo,
    mode,
    event.ticket_instructions,
    offline,
  );
  const now = scheduleTime();
  const reason = event.cancelled
    ? "This event has been cancelled."
    : !event.starts_at
      ? "Sales have not opened yet."
      : now >=
          Date.parse(
            event.registration_closes_at || event.ends_at || event.starts_at,
          )
        ? "Ticket sales have ended."
        : !stock.data
          ? "We couldn’t check availability. Please try again."
          : availability(
              tier,
              stock.data.find((r) => r.tier_id === tier.id)?.reserved ?? 0,
              now,
            );

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-10 text-paper">
      <h1 className="text-3xl font-semibold">Guest checkout</h1>
      <section className="space-y-5 rounded-media bg-paper p-5 text-night wrap-anywhere sm:p-8 [&_button[type=submit]]:min-h-12 [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-pill [&_button[type=submit]]:text-base [&_button[type=submit]]:font-semibold">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">{event.title}</h2>
          <p className="flex items-center gap-2 text-sm text-body">
            <CalendarDays size={17} aria-hidden className="shrink-0" />
            {formatEventWhen(event.starts_at, event.ends_at)}
          </p>
          <p className="flex items-center gap-2 text-sm text-body">
            <MapPin size={17} aria-hidden className="shrink-0" />
            {ticketVenue(event)}
          </p>
        </div>
        <div className="space-y-2 rounded-control bg-surface-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
            <span className="flex items-center gap-2">
              <Ticket size={19} aria-hidden />
              {tier.name}
            </span>
            <span>{ticketPrice(tier.price)}</span>
          </div>
          <p className="text-sm text-body">
            {event.ticket_demo
              ? "Demo only. No charge or admission."
              : "Price per person. Choose how many people will enter together."}
          </p>
        </div>
        {guest && !guest.email && (
          <p>Saved in this browser. Download your pass after booking.</p>
        )}
        {guest?.email && (
          <form
            action={leave}
            className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line pb-2 text-sm"
          >
            <input type="hidden" name="event" value={slug} />
            <input type="hidden" name="tier" value={tier.id} />
            <div className="min-w-0">
              <span className="flex items-center gap-1 font-semibold text-brand-700">
                <BadgeCheck size={17} aria-hidden />
                Email verified
              </span>
              {guest.email}
            </div>
            <button className={link}>Change email</button>
          </form>
        )}
        {existing ? (
          <div role="status">
            <p>You already have an order for this category.</p>
            <Link
              className={link}
              href={"/guest?order=" + ticketReference(existing.id)}
            >
              {existing.state === "issued"
                ? "View ticket"
                : "Check order status"}
            </Link>
          </div>
        ) : reason ? (
          <p role="status">{reason}</p>
        ) : guest ? (
          <>
            <h3 className="text-lg font-semibold">
              {tier.price ? "Ticket holder and payment" : "Ticket details"}
            </h3>
            <Booking
              key={tier.id}
              available={
                tier.limit === null
                  ? 20
                  : tier.limit -
                    (stock.data?.find((i) => i.tier_id === tier.id)?.reserved ??
                      0)
              }
              event={event.id}
              tier={tier.id}
              price={tier.price}
              demo={event.ticket_demo}
              sandbox={mode?.mode === "sandbox"}
              methods={methods}
              offline={offline}
              instructions={event.ticket_instructions}
            />
          </>
        ) : (
          <>
            <Access checkout quick />
            <Link
              className={link}
              href={"/login?next=" + encodeURIComponent(next)}
            >
              Sign in as a member
            </Link>
          </>
        )}
        <div className="border-t border-line pt-2">
          <Link className={link} href={back}>
            {existing ? "Choose another category" : "Change ticket"}
          </Link>
        </div>
      </section>
    </div>
  );
}
