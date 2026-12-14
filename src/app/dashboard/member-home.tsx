import { UpNext } from "./up-next";
import { EventPoster } from "@/components/public/event-poster";
import { publicMediaUrl } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  Play,
  Ticket,
  Vote,
} from "lucide-react";
import { dateBlock, formatEventTime } from "@/components/events/utils";
import type { Home } from "./overview";
import { Countdown } from "./countdown";

const icons = [GraduationCap, Vote, Ticket, Bell];
const explore = [
  {
    title: "Rap Rampage",
    href: "/rap-rampage",
    image: "/images/rap-rampage/hero-collage.png",
  },
  {
    title: "Dance Plus",
    href: "/dance-plus",
    image: "/images/dance-plus/hero-collage.png",
  },
  {
    title: "Masterclasses",
    href: "/masterclass",
    image: "/images/founder/work-4.webp",
  },
];
export function MemberHome({
  name,
  interests = [],
  home,
}: {
  name?: string | null;
  home: Home;
  interests?: string[];
}) {
  const suggestions = [...explore];
  if (interests.includes("Live events"))
    suggestions.push({
      title: "Live events",
      href: "/events",
      image: "/images/heroes/home.jpg",
    });
  suggestions.sort(
    (a, b) =>
      Number(interests.includes(b.title)) - Number(interests.includes(a.title)),
  );
  const { feature, activity, agendaIncomplete } = home;
  const agenda = home.agenda.slice(0, 4);
  return (
    <div className="space-y-7 sm:space-y-9">
      <h1 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-semibold wrap-anywhere">
        Welcome{name?.trim() ? ", " + name.trim().split(/\s+/)[0] : ""}!
      </h1>
      <section className="relative isolate flex min-h-80 items-end overflow-hidden rounded-media bg-studio p-6 text-paper sm:min-h-76 sm:items-center sm:p-10 lg:min-h-84">
        <Image
          src={feature.image}
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 75vw, 100vw"
          className="-z-20 object-cover object-[center_14%] sm:left-auto! sm:w-4/5!"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-stage via-night/85 to-transparent sm:bg-linear-to-r sm:from-night sm:from-20% sm:via-night/80 sm:via-45% sm:to-transparent" />
        <div className="max-w-full sm:max-w-[58%]">
          <h2 className="text-4xl leading-[1.05] font-bold tracking-tight wrap-anywhere sm:text-5xl xl:text-6xl">
            {feature.title}
          </h2>
          <p className="mt-3 max-w-sm text-base leading-snug text-paper sm:text-lg">
            {feature.detail}
          </p>
          {feature.starts && <Countdown starts={feature.starts} />}
          <a
            href={feature.href}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-mic-gold px-6 py-3 font-semibold text-stage transition-colors hover:bg-paper"
          >
            {feature.play && <Play size={18} fill="currentColor" />}
            {feature.action}
            {!feature.play && <ArrowRight size={18} />}
          </a>
        </div>
      </section>
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:gap-12">
        <section>
          <div className="mb-3 flex min-h-11 items-center justify-between gap-2">
            <h2 className="text-2xl font-semibold">Up next</h2>
            <Link
              href="/dashboard/schedule"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
            >
              My schedule <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="divide-y divide-line rounded-media border border-line bg-paper px-4 sm:px-5">
            <UpNext
              key={agenda.map((item) => item.kind + item.target).join("|")}
            >
              {agenda.map((item) => {
                const { day, month } = dateBlock(item.time);
                const cover = publicMediaUrl(item.cover);
                return (
                  <a
                    key={item.kind + item.target}
                    href={item.href}
                    className="group block py-5"
                  >
                    {item.demo ? (
                      <div className="mb-4">
                        <EventPoster />
                      </div>
                    ) : cover ? (
                      <Image
                        className="mb-4 aspect-[2/1] w-full rounded-control object-cover"
                        src={cover}
                        width={600}
                        height={300}
                        alt=""
                      />
                    ) : null}
                    <span className="flex items-center gap-4">
                      <span className="flex w-14 shrink-0 flex-col items-center rounded-control bg-brand-50 py-2 font-semibold text-brand-700">
                        <span className="text-xs tracking-wider uppercase">
                          {month}
                        </span>
                        <span className="text-2xl leading-tight">{day}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-body">
                          {item.detail} · {formatEventTime(item.time)} GMT
                        </span>
                        <span className="mt-1 block text-lg leading-tight font-semibold wrap-anywhere group-hover:text-brand-600">
                          {item.title}
                        </span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-brand-600" />
                    </span>
                  </a>
                );
              })}
            </UpNext>
            {!agenda.length && !agendaIncomplete && (
              <div className="flex items-center gap-3 py-6 text-body">
                <CalendarDays className="shrink-0" />
                No upcoming dates yet.
              </div>
            )}
            {agendaIncomplete && (
              <p role="status" className="py-4 text-body">
                Some dates could not load. Refresh to try again.
              </p>
            )}
          </div>
        </section>
        <section>
          <h2 className="mb-3 flex min-h-11 items-center text-2xl font-semibold">
            My activity
          </h2>
          <div className="divide-y divide-line rounded-media border border-line bg-paper px-4 sm:px-5">
            {activity.map(({ href, title, detail }, index) => {
              const Icon = icons[index];
              return (
                <Link
                  key={title}
                  href={href}
                  className="group flex items-center gap-3 py-3.5"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold group-hover:text-brand-600">
                      {title}
                    </span>
                    <span className="block text-sm text-body wrap-anywhere">
                      {detail ?? "Unavailable. Open to retry."}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-brand-600" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
      <section>
        <h2 className="mb-4 text-2xl font-semibold">Explore FutureFlip</h2>
        <div className="flex snap-x gap-4 overflow-x-auto pb-2">
          {suggestions.map((item) => (
            <a
              href={item.href}
              key={item.href}
              className="relative isolate flex min-h-40 min-w-[75%] flex-1 snap-start items-end justify-between gap-2 overflow-hidden rounded-media bg-studio p-5 text-xl leading-tight font-semibold text-paper sm:min-w-[40%] md:min-w-52 xl:min-w-0"
            >
              <Image
                fill
                sizes="(max-width:640px) 75vw, 32vw"
                className="-z-20 object-cover"
                src={item.image}
                alt=""
              />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-stage via-stage/40 to-transparent" />
              {item.title}
              <ArrowUpRight className="shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
