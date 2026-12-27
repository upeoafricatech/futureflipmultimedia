import { offlineOptions } from "@/lib/offline-server";
import { TicketTools } from "./tools";
import { DemoCheckout } from "./demo-checkout";
import { latestDemo } from "@/lib/demo-ticket";

import { memberForm } from "@/lib/verified-forms";
import { memberTickets } from "@/lib/member-tickets";
import { TicketEvents } from "./events";
import { TicketList } from "./ticket-card";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getEvent, scheduleTime, manualTicketEnabled } from "@/lib/events";
import { Payment, Checking, TicketQuantity } from "./payment";
import { checkoutOptions, startCheckout } from "@/lib/ticket-gateway";
import {
  ticketCheckoutMethods,
  paymentMethods,
  availability,
  ticketVenue,
  ticketPrice,
  tiers,
} from "@/lib/tickets";
import { formatEventWhen } from "@/components/events/utils";
import { AdminBtn, AdminPage } from "@/components/admin/ui";
import { Receipt } from "./receipt";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";

const path = "/dashboard/tickets";
async function book(form: FormData) {
  "use server";
  const member = await requireUser(path);
  const parsed = z
    .object({
      quantity: z.coerce.number().int().min(1).max(20).default(1),
      event: z.uuid(),
      tier: z.uuid(),
      price: z.coerce.number().nonnegative(),
      method: z.enum(paymentMethods).optional(),
      reference: z.string().trim().min(4).max(90).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(path + "?error=invalid");
  const t = parsed.data;
  if (t.method === "Monime" || t.method === "Orange Web") {
    const destination = await startCheckout(member.sub, t).catch(
      () => path + "?error=gateway",
    );
    revalidatePath("/dashboard", "layout");
    redirect(destination);
  }
  if (t.price > 0 && !(await manualTicketEnabled(t.event, t.method)))
    redirect(path + "?error=gateway");
  const { data, error } = await memberForm(member.sub, "book_event_pass", {
    p_quantity: t.quantity,
    p_event: t.event,
    p_tier: t.tier,
    p_price: t.price,
    p_method: t.method,
    p_reference: t.reference,
  });
  if (error)
    redirect(
      path +
        "?error=" +
        (error.code === "23505"
          ? "reference"
          : error.message === "sold_out"
            ? "sold"
            : "invalid"),
    );
  revalidatePath("/dashboard", "layout");
  redirect(path + "?ticket=" + data);
}
type Params = {
  demo?: string;
  event?: string;
  tier?: string;
  ticket?: string;
  error?: string;
};
export default async function Tickets({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const user = await requireUser(path);
  const db = await createClient();
  const [data, event, sample] = await Promise.all([
    memberTickets(user.sub),
    params.event ? getEvent(params.event) : null,
    latestDemo(user.sub),
  ]);
  const tier = tiers(event?.ticket_tiers).find((t) => t.id === params.tier);
  const existing = data.find(
    (p) =>
      !event?.ticket_demo &&
      p.event_id === event?.id &&
      p.tier_id === params.tier &&
      p.state !== "rejected",
  );
  const selected = existing ?? data.find((p) => p.id === params.ticket);
  const info = selected?.event;
  const now = scheduleTime();
  const paid = tier && tier.price > 0;
  const offline = paid && !event?.ticket_demo ? await offlineOptions() : null;
  const online = paid && !event?.ticket_demo ? await checkoutOptions() : null;
  const { data: stock, error: stockError } =
    event && !existing
      ? await db.rpc("ticket_availability", { p_event: event.id })
      : { data: null, error: null };
  const reason =
    event &&
    tier &&
    !event.cancelled &&
    event.starts_at &&
    !stockError &&
    Date.parse(
      event.registration_closes_at || event.ends_at || event.starts_at,
    ) > now
      ? availability(
          tier,
          stock?.find((t) => t.tier_id === tier.id)?.reserved ?? 0,
          now,
        )
      : "Booking unavailable";
  return (
    <AdminPage
      title={params.event && !selected ? "Ticket checkout" : "My tickets"}
      action={
        <Link
          className="text-sm font-semibold text-brand-700"
          href={path + "#events"}
        >
          Events
        </Link>
      }
    >
      <Link
        className="mb-4 inline-block text-sm text-brand-700 underline"
        href="/guest"
      >
        Find tickets booked as a guest
      </Link>
      {params.error && (
        <p className="mb-4 text-red-700" role="alert">
          {params.error === "gateway"
            ? "Unable to open checkout. Check My tickets before trying again."
            : params.error === "reference"
              ? "This reference has already been submitted."
              : params.error === "sold"
                ? "This ticket just sold out."
                : "Booking unavailable. Check the event details and try again."}
        </p>
      )}
      <div className="space-y-5">
        {(params.event || selected) && (
          <section className="max-w-xl min-w-0 space-y-4 rounded-md border border-line bg-white p-5 wrap-anywhere">
            <Link
              href={path}
              className="inline-block py-2 text-sm font-semibold text-brand-700"
            >
              ← All tickets
            </Link>
            {selected && (
              <p className="text-sm font-semibold">
                {selected.label} · {selected.event.title}
              </p>
            )}
            {selected ? (
              selected.voided_at ? (
                <p>
                  This ticket was voided and cannot be used for admission.
                  Contact FutureFlip for help.
                </p>
              ) : selected.checked_at ? (
                <p>
                  Checked in {formatEventWhen(selected.checked_at)} · This
                  ticket has been used.
                </p>
              ) : selected.ended ? (
                <p>This event has ended.</p>
              ) : !info ||
                info.cancelled ||
                selected.label === "Unavailable" ? (
                <p>
                  Event unavailable or cancelled. Contact FutureFlip for help.
                </p>
              ) : selected.state === "pending" ? (
                <>
                  {selected.checkout_session && <Checking id={selected.id} />}
                  <form action={book}>
                    <input
                      type="hidden"
                      name="event"
                      value={selected.event_id}
                    />
                    <input type="hidden" name="tier" value={selected.tier_id} />
                    <input
                      type="hidden"
                      name="quantity"
                      value={selected.quantity}
                    />
                    <input
                      type="hidden"
                      name="price"
                      value={
                        Math.round(
                          (selected.price_sle * 100) / selected.quantity,
                        ) / 100
                      }
                    />
                    <input
                      type="hidden"
                      name="method"
                      value={
                        selected.checkout_session?.startsWith("om-") ||
                        selected.payment_method === "Orange Web"
                          ? "Orange Web"
                          : "Monime"
                      }
                    />
                    <AdminBtn type="submit">Resume checkout</AdminBtn>
                  </form>
                </>
              ) : selected.state === "review" ? (
                <p>
                  Payment for {info.title} is under review. Your receipt will
                  appear here once confirmed.
                </p>
              ) : selected.state === "rejected" && selected.issued_at ? (
                <p>This ticket was refunded and cannot be used for entry.</p>
              ) : selected.state === "rejected" && selected.checkout_mode ? (
                <p>Checkout closed. Return to the event to start again.</p>
              ) : selected.state === "rejected" ? (
                <p>
                  Payment declined. Check your reference before booking again.{" "}
                  <Link
                    className="font-semibold text-brand-700 underline"
                    href={path + "#events"}
                  >
                    Return to tickets
                  </Link>
                </p>
              ) : (
                <>
                  {" "}
                  <Receipt
                    ticket={{
                      holder: selected.holder ?? undefined,
                      id: selected.id,
                      title: info.title,
                      tier: selected.tier_name,
                      issued: formatEventWhen(selected.issued_at!),
                      when: formatEventWhen(info.starts_at, info.ends_at),
                      venue: ticketVenue(info),
                      total: ticketPrice(selected.price_sle),
                      demo: selected.demo,
                      used: selected.state === "used",
                    }}
                  />
                  {selected.active && (
                    <TicketTools
                      member
                      id={selected.id}
                      title={info.title}
                      start={info.starts_at}
                      end={info.ends_at}
                      venue={info.venue}
                      updated={
                        "updated_at" in info &&
                        Date.parse(info.updated_at) >
                          Date.parse(selected.created_at)
                      }
                    />
                  )}
                </>
              )
            ) : event?.ticket_demo && tier ? (
              <DemoCheckout
                event={event}
                tier={tier}
                ready={params.demo === "ready"}
                reason={reason}
              />
            ) : reason || !tier || !event ? (
              <p>{reason || "Unavailable"}</p>
            ) : (
              <>
                <h2 className="text-xl font-semibold">{event.title}</h2>
                <p className="text-sm">
                  {formatEventWhen(event.starts_at, event.ends_at)} ·{" "}
                  {ticketVenue(event)}
                </p>
                <div className="flex justify-between gap-3 border-y border-line py-4 text-lg font-semibold">
                  <span>{tier.name}</span>
                  <span>{ticketPrice(tier.price)}</span>
                </div>
                <form action={book} className="space-y-5">
                  <input type="hidden" name="event" value={event.id} />
                  <input type="hidden" name="tier" value={tier.id} />
                  <input type="hidden" name="price" value={tier.price} />
                  <TicketQuantity
                    key={"quantity-" + tier.id}
                    price={tier.price}
                    available={
                      tier.limit === null
                        ? 20
                        : tier.limit -
                          (stock?.find((i) => i.tier_id === tier.id)
                            ?.reserved ?? 0)
                    }
                  />
                  {paid ? (
                    <Payment
                      key={tier.id}
                      methods={ticketCheckoutMethods(
                        event.ticket_methods,
                        event.ticket_demo,
                        online,
                        event.ticket_instructions,
                        offline,
                      )}
                      offline={offline}
                      instructions={event.ticket_instructions}
                      preview={false}
                      sandbox={online?.mode === "sandbox"}
                    />
                  ) : (
                    <AdminBtn type="submit">Claim free ticket</AdminBtn>
                  )}
                </form>
                <Link
                  className="inline-block py-2 text-sm font-semibold text-brand-700"
                  href={path + "#events"}
                >
                  Change ticket
                </Link>
              </>
            )}
          </section>
        )}
        {!params.event && !selected && (
          <>
            <TicketList tickets={data} sample={sample} owner={user.sub} />
            <TicketEvents tickets={data} />
          </>
        )}
      </div>
    </AdminPage>
  );
}
