import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, MapPin, Ticket } from "lucide-react";
import { formatEventWhen } from "@/components/events/utils";
import { publicMediaUrl } from "@/lib/constants";
import type { MemberTicket } from "@/lib/member-tickets";
import { ticketPrice } from "@/lib/tickets";
import { cn } from "@/lib/utils";

export function TicketCard({ pass }: { pass: MemberTicket }) {
  const e = pass.event;
  const image = publicMediaUrl(e.cover_path);
  const issued = pass.state === "issued" || pass.state === "used";
  const status =
    pass.label === "Event ended" && pass.state === "used"
      ? "Event ended · Checked in"
      : pass.label;
  return (
    <article className="isolate grid min-w-0 overflow-hidden rounded-lg border border-line bg-white @2xl:grid-cols-[minmax(0,1fr)_13rem]">
      <div className="relative isolate flex min-h-56 flex-col justify-between gap-7 overflow-hidden bg-night p-5 text-paper @2xl:p-7">
        <div
          aria-hidden
          className="absolute inset-0 -z-20 bg-linear-to-r from-night via-studio to-brand-500"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-20 opacity-20 [background-image:radial-gradient(var(--paper)_1px,transparent_1px)] [background-size:13px_13px] [mask-image:linear-gradient(to_left,black,transparent)]"
        />
        <div
          aria-hidden
          className="absolute -top-1/3 right-[18%] -z-20 h-[170%] w-[12%] rotate-[23deg] bg-mic-gold"
        />
        <Image
          src={image || "/images/rap-rampage/hero-collage.png"}
          alt=""
          fill
          unoptimized={!!image && image.startsWith("http")}
          sizes="(min-width:1024px) 630px,100vw"
          className={cn(
            "-z-10 object-right",
            pass.demo || !image
              ? "object-contain object-bottom-right"
              : "object-cover",
            pass.history && "grayscale",
          )}
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-r from-night via-night/80 to-night/10"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <Ticket aria-hidden size={19} className="text-mic-gold" />
          FutureFlip <span aria-hidden>·</span>{" "}
          <span className="text-mic-gold">{status}</span>
        </div>
        <div className="space-y-3 wrap-anywhere">
          <h3 className="max-w-[85%] text-2xl leading-tight font-semibold tracking-tight text-balance @2xl:text-3xl">
            {e.title}
          </h3>
          <div className="space-y-1 text-sm font-medium">
            <p className="flex items-start gap-2">
              <CalendarDays
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-mic-gold"
              />
              {formatEventWhen(e.starts_at, e.ends_at)}
            </p>
            {e.venue && (
              <p className="flex items-start gap-2">
                <MapPin
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-mic-gold"
                />
                {e.venue}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-brand-200 p-5 @2xl:flex-col @2xl:justify-center @2xl:gap-5 @2xl:border-t-0 @2xl:border-l-2 @2xl:text-center">
        <span
          aria-hidden
          className="absolute -top-3 -left-3 size-6 rounded-full border border-line bg-surface-2"
        />
        <span
          aria-hidden
          className="absolute -top-3 -right-3 size-6 rounded-full border border-line bg-surface-2 @2xl:top-auto @2xl:-bottom-3 @2xl:-left-3"
        />
        <div className="min-w-0 wrap-anywhere">
          <p className="text-xl font-bold text-ink-900">{pass.tier_name}</p>
          <p className="text-sm font-semibold text-brand-700">
            {ticketPrice(pass.price_sle)}
          </p>
          <p className="mt-1 text-xs text-body">
            {pass.demo
              ? "Demo · No admission"
              : pass.active
                ? "Admit one"
                : null}
          </p>
        </div>
        <Link
          href={"/dashboard/tickets?ticket=" + pass.id}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-mic-gold px-4 text-sm font-semibold text-night hover:brightness-95 focus-visible:outline-2 focus-visible:outline-brand-700"
        >
          {issued ? "View ticket" : "View status"}
          <ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
    </article>
  );
}

export function TicketList({ tickets }: { tickets: MemberTicket[] }) {
  const current = tickets
    .filter((p) => !p.history)
    .sort(
      (a, b) => Date.parse(a.event.starts_at) - Date.parse(b.event.starts_at),
    );
  const past = tickets
    .filter((p) => p.history)
    .sort(
      (a, b) => Date.parse(b.event.starts_at) - Date.parse(a.event.starts_at),
    );
  return (
    <div className="@container max-w-5xl space-y-9">
      {current.length > 0 ? (
        <div className="space-y-5">
          {current.map((pass) => (
            <TicketCard key={pass.id} pass={pass} />
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-line bg-white p-6 text-body">
          No upcoming tickets.{" "}
          <Link
            href="/events"
            className="font-semibold text-brand-700 underline underline-offset-4"
          >
            Browse events
          </Link>
        </p>
      )}
      {!!past.length && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-ink-900">Ticket history</h2>
          {past.map((pass) => (
            <TicketCard key={pass.id} pass={pass} />
          ))}
        </section>
      )}
    </div>
  );
}
