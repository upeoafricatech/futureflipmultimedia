import { StructuredData } from "@/components/public/structured-data";
import { company } from "@/lib/content";
import { EventPoster } from "@/components/public/event-poster";
import { EventTickets } from "@/components/public/event-tickets";
import { scheduleTime } from "@/lib/events";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { getEvent } from "@/lib/events";
import { eventLink, eventState } from "@/lib/event-schedule";
import { publicMediaUrl } from "@/lib/constants";
import {
  formatEventWhen,
  modeLabel,
  parseAgenda,
  parseSpeakers,
} from "@/components/events/utils";
import { renderArticleBody } from "@/lib/blog";
import { pageTitleClass, sectionTitleClass } from "@/lib/typography";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const e = await getEvent((await params).slug);
  if (!e) notFound();
  const title = (e.cancelled ? "Cancelled · " : "") + (e.meta_title || e.title);
  const description =
    e.meta_description || e.summary || formatEventWhen(e.starts_at, e.ends_at);
  const url = "/events/" + e.slug,
    cover = publicMediaUrl(e.cover_path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: e.ticket_demo || e.cancelled ? { index: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      images: [cover || "/images/rap-rampage/cypher-06.jpg"],
    },
  };
}
export default async function EventDetail({ params }: Props) {
  const e = await getEvent((await params).slug);
  if (!e) notFound();
  const agenda = parseAgenda(e.agenda),
    people = parseSpeakers(e.speakers),
    cover = publicMediaUrl(e.cover_path);
  const state = eventState(e, scheduleTime());
  const closed =
    e.registration_closes_at &&
    Date.parse(e.registration_closes_at) <= scheduleTime();
  return (
    <article className="mx-auto max-w-5xl space-y-9 px-4 py-10 wrap-anywhere text-paper md:space-y-12 md:px-6 md:py-16">
      <StructuredData
        value={{
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: company.domain,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Events",
              item: company.domain + "/events",
            },
            { "@type": "ListItem", position: 3, name: e.title },
          ],
        }}
      />
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-2 text-sm text-muted"
      >
        <Link href="/" className="hover:text-paper">
          Home
        </Link>
        <ChevronRight aria-hidden size={14} className="shrink-0" />
        <Link href="/events" className="hover:text-paper">
          Events
        </Link>
        <ChevronRight aria-hidden size={14} className="shrink-0" />
        <span
          aria-current="page"
          className="truncate font-semibold text-mic-gold"
        >
          {e.title}
        </span>
      </nav>
      <header className="space-y-5">
        <p className="font-medium text-mic-gold">
          {state}
          {e.category ? " · " + e.category : ""}
        </p>
        <h1 className={pageTitleClass}>{e.title}</h1>
      </header>
      {e.ticket_demo && !e.cancelled && state !== "Past" && (
        <a
          href="#tickets"
          className="inline-flex min-h-11 items-center rounded-full bg-mic-gold px-5 font-semibold text-stage"
        >
          Choose a demo ticket
        </a>
      )}
      {e.ticket_demo ? (
        <EventPoster />
      ) : (
        cover && (
          <Image
            width={1024}
            height={576}
            src={cover}
            alt={e.title}
            className="aspect-video w-full rounded-media object-cover"
            preload
          />
        )
      )}
      {(e.summary || e.body) && (
        <section className="space-y-4">
          <h2 className={sectionTitleClass}>About the event</h2>
          {e.summary && (
            <p className="max-w-3xl text-lg leading-relaxed text-muted md:text-xl">
              {e.summary}
            </p>
          )}
          {e.body && (
            <div
              className="max-w-3xl space-y-4 text-lg leading-relaxed text-muted [&_a]:text-mic-gold [&_a]:underline [&_h2]:text-3xl [&_h2]:text-paper [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_ul]:list-inside [&_ul]:list-disc [&_table]:block [&_table]:overflow-x-auto [&_pre]:overflow-auto"
              dangerouslySetInnerHTML={{
                __html: renderArticleBody(e.body).html,
              }}
            />
          )}
        </section>
      )}
      {!!people.length && (
        <section>
          <h2 className={sectionTitleClass}>Lineup</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2">
            {people.map((p, i) => (
              <li key={i} className="flex items-center gap-4">
                {p.photo_path && (
                  <Image
                    src={publicMediaUrl(p.photo_path)!}
                    alt=""
                    width={72}
                    height={72}
                    className="size-18 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="text-xl">{p.name}</h3>
                  <p className="text-muted">{p.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex flex-wrap items-center justify-between gap-5 border-y border-paper/15 py-6">
        <div className="space-y-3">
          <p className="flex gap-3">
            <CalendarDays className="size-5 shrink-0 text-mic-gold" />
            {formatEventWhen(e.starts_at, e.ends_at)}
          </p>
          <p className="flex gap-3">
            <MapPin className="size-5 shrink-0 text-mic-gold" />
            {modeLabel(e.mode)}
            {e.venue
              ? " · " + e.venue
              : e.mode === "online"
                ? ""
                : " · Venue to be announced"}
          </p>
          {e.registration_closes_at && !e.cancelled && state !== "Past" && (
            <p className="text-sm text-muted">
              {closed
                ? "Registration closed"
                : "Registration closes " +
                  formatEventWhen(e.registration_closes_at)}
            </p>
          )}
        </div>
        {!closed &&
          !e.cancelled &&
          state !== "Past" &&
          e.action_url &&
          eventLink.safeParse(e.action_url).success && (
            <a
              className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-mic-gold px-6 font-medium text-night"
              href={e.action_url}
            >
              {e.registration_closes_at
                ? "Register"
                : e.mode === "online"
                  ? "Join online"
                  : "Event link"}
              <ArrowUpRight className="size-4" />
            </a>
          )}
      </section>
      <EventTickets event={e} />
      {!!agenda.length && (
        <section>
          <h2 className={sectionTitleClass}>Programme</h2>
          <ol className="mt-5 divide-y divide-paper/15">
            {agenda.map((a, i) => (
              <li key={i} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr]">
                <span className="text-mic-gold">{a.time}</span>
                <div>
                  <h3 className="text-xl">{a.title}</h3>
                  <p className="text-muted">{a.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!e.gallery.length && (
        <div className="grid grid-cols-2 gap-3">
          {e.gallery.map((path, i) => (
            <Image
              key={i}
              src={publicMediaUrl(path)!}
              alt=""
              width={540}
              height={360}
              className="aspect-[3/2] rounded-media object-cover"
            />
          ))}
        </div>
      )}
    </article>
  );
}
