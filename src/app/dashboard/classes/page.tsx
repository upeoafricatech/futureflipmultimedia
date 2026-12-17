import { offlineOptions } from "@/lib/offline-server";
import { checkoutOptions } from "@/lib/ticket-gateway";
import { RefreshSchedule } from "@/components/live/refresh";
import { scheduleTime } from "@/lib/events";
import { Reveal } from "@/components/motion/reveal";
import { Celebration } from "./celebration";
import { Sessions } from "@/components/live/sessions";
import { schedule, duration, liveLink } from "@/lib/live";
import { materials } from "@/lib/class-materials";
import { ResourceGroups } from "./resources";
import { Overview } from "./overview";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  Camera,
  Clapperboard,
  AudioLines,
  Video,
  Radio,
  Aperture,
  Cpu,
  GraduationCap,
} from "lucide-react";
import {
  courseList,
  progress,
  learningLink,
  type Course,
} from "@/lib/learning";
import { feeLabel, sessionTime } from "@/lib/programmes";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { masterclassTopics } from "@/content/masterclass";
import { SessionCard } from "./session";
import { Classroom, Meter } from "./classroom";

const base = "/dashboard/classes";
const tabs = { mine: "My learning", explore: "Explore", history: "History" };
function Cover({
  course,
  eager = false,
}: {
  course?: Course;
  eager?: boolean;
}) {
  return (
    <Image
      loading={eager ? "eager" : "lazy"}
      unoptimized
      fill
      className="object-cover"
      alt={course?.cover ? course.alt : ""}
      src={course?.cover || "/images/rap-rampage/studio-desk.jpg"}
    />
  );
}
function Empty({ tab, name }: { tab: keyof typeof tabs; name: string }) {
  const browse = tab === "explore";
  return (
    <>
      <div className="relative isolate overflow-hidden rounded-media bg-studio px-6 py-12 text-paper sm:p-14">
        <Cover eager />
        <div className="absolute inset-0 bg-linear-to-r from-night via-night/90 to-night/30" />
        <div className="relative max-w-sm space-y-4 wrap-anywhere">
          {tab === "history" ? (
            <GraduationCap className="size-10 text-mic-gold" />
          ) : (
            <Celebration wave />
          )}
          <h2 className="text-3xl font-semibold">
            {browse
              ? "Explore the curriculum"
              : tab === "mine"
                ? name
                  ? "Start your first class, " + name
                  : "Start your first class"
                : "Your learning history"}
          </h2>
          <p>
            {browse
              ? "There are no new classes open for registration. Discover the skills you can learn at FutureFlip."
              : tab === "mine"
                ? "Choose a class to start learning. You can pick up where you left off from any device."
                : "Finished lessons and past registrations will appear here."}
          </p>
          <Link
            href={browse ? "/masterclass" : base + "?tab=explore"}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-mic-gold px-5 font-semibold text-night"
          >
            {browse ? "View all topics" : "Explore classes"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
      {browse && (
        <div className="divide-y divide-line overflow-hidden rounded-media border border-line bg-paper">
          {masterclassTopics.map((t, i) => {
            const Icon =
              [Video, Camera, Clapperboard, AudioLines, Radio, Aperture, Cpu][
                i
              ] ?? GraduationCap;
            return (
              <article
                key={t.slug}
                className="flex items-center gap-4 p-4 sm:p-5"
              >
                <span
                  className={
                    "grid size-12 shrink-0 place-items-center rounded-control " +
                    (i % 2
                      ? "bg-mic-gold/20 text-night"
                      : "bg-brand-100 text-brand-700")
                  }
                >
                  <Icon />
                </span>
                <div>
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="mt-2 text-sm text-body">{t.learn}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
export default async function MyClasses({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; lesson?: string; tab?: string }>;
}) {
  const { session, lesson, tab } = await searchParams;
  const user = await requireUser(
    session && /^[a-f0-9-]{36}$/i.test(session)
      ? learningLink(
          session,
          lesson && /^[a-f0-9-]{36}$/i.test(lesson) ? lesson : undefined,
        ) +
          (["live", "resources", "overview", "lessons"].includes(tab ?? "")
            ? "&tab=" + tab
            : "")
      : base,
  );
  const db = await createClient();
  const [classes, live, lessons, people] = await Promise.all([
    db.rpc("available_classes"),
    db.rpc("live_schedule", { p_class: null, p_editor: false }),
    db.rpc("learning_dashboard"),
    db.from("enrollments").select("*").eq("member_id", user.sub),
  ]);
  const dates = schedule.safeParse(live.data).data;
  const courses = courseList.safeParse(lessons.data);
  if (classes.error || people.error || lessons.error || !courses.success)
    return (
      <p role="alert">
        Unable to load your classes.{" "}
        <Link href={base} className="underline">
          Try again
        </Link>
      </p>
    );
  const byId = new Map(courses.data.map((c) => [c.id, c]));
  const enrolled = new Map(people.data.map((e) => [e.class_id, e]));
  const now = scheduleTime();
  const available = new Set(
    dates
      ?.filter(
        (t) =>
          t.status === "live" &&
          Date.parse(t.start) <= now &&
          now < Date.parse(t.end),
      )
      .map((t) => t.classId),
  );
  const rows = classes.data.flatMap((c) => {
    const course = byId.get(c.id);
    if (!course) return [];
    const entry = enrolled.get(c.id);
    const past =
      c.status === "archived" ||
      ["refunded", "cancelled"].includes(entry?.status ?? "");
    const stats = progress(course);
    const watched = [
      ...course.past,
      ...course.lessons
        .filter((l) => l.completed)
        .map((l) => ({ title: l.title, completed: l.completed! })),
    ];
    const recent = Math.max(
      0,
      ...course.lessons.map((l) => (l.updated ? Date.parse(l.updated) : 0)),
    );
    return [
      {
        c,
        course,
        entry,
        past,
        stats,
        watched,
        recent,
        onAir: entry?.status === "confirmed" && !past && available.has(c.id),
      },
    ];
  });
  const current = rows.find((r) => r.c.id === session);
  if (current) {
    const { c, course, entry, stats } = current;
    const playable = !!stats.next?.videoId;
    const allowed = entry?.status === "confirmed" && !current.past;
    const sessions = dates?.filter((t) => t.classId === c.id);
    const showLive = allowed;
    const activeTab =
      showLive && (tab === "live" || (!tab && !lesson && c.format === "live"))
        ? "live"
        : tab === "overview" || (!course.lessons.length && tab !== "resources")
          ? "overview"
          : tab === "resources" && allowed
            ? "resources"
            : "lessons";
    if (playable && !lesson && activeTab === "lessons")
      redirect(learningLink(c.id, stats.next.id));
    const result = allowed
      ? await db.rpc("class_materials", { p_class: c.id, p_editor: false })
      : null;
    const resources = materials.safeParse(result?.data).data;
    const address = learningLink(
      c.id,
      course.lessons.find((l) => l.id === lesson)?.id ?? stats.next?.id,
    );
    return (
      <div className="min-w-0 space-y-6 wrap-anywhere">
        <Link
          href={entry ? base : base + "?tab=explore"}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600"
        >
          <ChevronLeft size={16} />
          Masterclasses
        </Link>
        <header>
          <h1 className="text-3xl font-semibold">{c.title}</h1>
          <p className="mt-2 text-body">
            {[
              course.teacher,
              course.level,
              course.earned && "Completed " + sessionTime(course.earned),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </header>
        {(!playable || c.format === "live") && (
          <SessionCard
            offline={await offlineOptions()}
            key={entry?.status ?? c.id}
            session={c}
            entry={entry}
            mode={
              entry?.currency === "SLE" && entry.amount > 0
                ? await checkoutOptions()
                : null
            }
          />
        )}
        {entry?.status === "confirmed" &&
          c.format === "recorded" &&
          !playable &&
          !current.past && (
            <p role="alert">
              This recording is unavailable.{" "}
              <Link className="underline" href="/dashboard/help">
                Get help
              </Link>
            </p>
          )}
        <nav
          aria-label="Class sections"
          className="grid grid-cols-2 gap-1 rounded-media bg-surface-3 p-1 text-sm font-semibold sm:flex sm:flex-wrap"
        >
          {[
            ...(course.lessons.length ? ["Lessons"] : []),
            "Overview",
            ...(showLive ? ["Live"] : []),
            ...(allowed ? ["Resources"] : []),
          ].map((label) => (
            <Link
              key={label}
              prefetch={false}
              scroll={false}
              aria-current={
                activeTab === label.toLowerCase() ? "page" : undefined
              }
              href={address + "&tab=" + label.toLowerCase()}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-control px-2 text-body aria-[current=page]:bg-brand-700 aria-[current=page]:text-paper aria-[current=page]:shadow-sm"
            >
              {label === "Live" ? "Live sessions" : label}
              {label === "Resources" && resources && (
                <span className="rounded-pill bg-brand-100 px-2 py-0.5 text-xs text-brand-700">
                  {resources.files.length}
                </span>
              )}
            </Link>
          ))}
        </nav>
        {allowed && !resources && (
          <p role="alert">
            Materials unavailable. Refresh to check your access.
          </p>
        )}
        {activeTab === "live" ? (
          sessions ? (
            <Sessions
              items={sessions}
              configured={!!process.env.DAILY_API_KEY?.trim()}
            />
          ) : (
            <p role="alert">Schedule unavailable. Refresh to retry.</p>
          )
        ) : activeTab === "overview" ? (
          <Reveal y={10}>
            <Overview course={course} summary={c.summary} />
          </Reveal>
        ) : activeTab === "resources" ? (
          resources && (
            <ResourceGroups
              course={c.id}
              lessons={resources.lessons}
              files={resources.files}
            />
          )
        ) : (
          <Classroom
            key={c.id + (lesson ?? "")}
            course={course}
            selected={lesson}
            files={resources?.files}
          />
        )}
      </div>
    );
  }
  const mine = rows
    .filter((r) => r.entry && !r.past)
    .sort(
      (a, b) =>
        Number(b.onAir) - Number(a.onAir) ||
        Number(!!b.stats.next?.videoId) - Number(!!a.stats.next?.videoId) ||
        b.recent - a.recent,
    );
  const groups = {
    mine,
    explore: rows.filter((r) => !r.entry),
    history: rows.filter(
      (r) =>
        r.past ||
        r.course.earned ||
        r.watched.length ||
        dates?.some((t) => t.classId === r.c.id && t.seconds > 0),
    ),
  };
  const active =
    tab === "history" || tab === "explore" || tab === "mine"
      ? tab
      : mine.length
        ? "mine"
        : "explore";
  return (
    <div className="min-w-0 space-y-6">
      {dates?.some((t) => t.status === "live" || t.status === "scheduled") && (
        <RefreshSchedule />
      )}
      <h1 className="text-3xl font-semibold">Masterclasses</h1>
      {session && <p role="alert">This class is no longer available.</p>}
      <nav
        aria-label="Masterclasses"
        className="grid grid-cols-3 gap-1 rounded-media border border-line bg-surface-3 p-1 text-sm font-semibold sm:inline-flex sm:text-base"
      >
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map((t) => (
          <Link
            key={t}
            href={base + "?tab=" + t}
            aria-current={t === active ? "page" : undefined}
            className="flex min-h-11 items-center justify-center rounded-control text-body sm:px-6 aria-[current=page]:bg-brand-700 aria-[current=page]:text-paper"
          >
            {tabs[t]}
          </Link>
        ))}
      </nav>
      {!groups[active].length ? (
        <Reveal y={10}>
          <Empty
            tab={active}
            name={
              typeof user.user_metadata?.full_name === "string"
                ? user.user_metadata.full_name.trim().split(/\s/)[0]
                : ""
            }
          />
        </Reveal>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {groups[active].map(
            ({ c, course, stats, entry, watched, past, onAir }, index) => {
              const ready = !!stats.next?.videoId;
              const highlight =
                active === "mine" && index === 0 && (ready || onAir);
              return (
                <article
                  key={c.id}
                  className={
                    "overflow-hidden rounded-media border border-line bg-paper " +
                    (highlight
                      ? "col-span-full grid md:grid-cols-[40%_1fr]"
                      : "")
                  }
                >
                  <div className="relative min-h-40">
                    <Cover course={course} eager={index === 0} />
                    {onAir ? (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-pill bg-on-air px-3 py-1 text-sm font-semibold text-paper">
                        <Radio size={16} /> Live now
                      </span>
                    ) : (
                      course.earned && (
                        <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-pill bg-night px-3 text-sm font-semibold text-paper">
                          <Celebration />
                          Course complete
                        </span>
                      )
                    )}
                  </div>
                  <div className="min-w-0 space-y-3 break-words p-5 sm:p-6">
                    <p className="text-sm font-semibold text-brand-600">
                      {[
                        c.format === "live"
                          ? sessionTime(c.starts_at)
                          : course.lessons.length +
                            (course.lessons.length === 1
                              ? " lesson"
                              : " lessons"),
                        course.level,
                        feeLabel(c.fee, c.currency),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <h2 className="text-2xl font-semibold">{c.title}</h2>
                    {course.teacher && (
                      <p className="text-sm text-body">{course.teacher}</p>
                    )}
                    {ready ? (
                      <>
                        <Meter course={course} />
                        {stats.remaining.length > 0 && (
                          <p className="text-sm text-body">
                            Up next · {stats.next.title}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="line-clamp-3 text-body">{c.summary}</p>
                    )}
                    {entry && (
                      <p className="text-sm capitalize">
                        {c.status === "archived"
                          ? "Archived"
                          : entry.status.replaceAll("_", " ")}
                        {course.earned &&
                          " · Completed " + sessionTime(course.earned)}
                      </p>
                    )}
                    {active === "history" && (
                      <ul className="divide-y divide-line text-sm">
                        {dates
                          ?.filter((t) => t.classId === c.id && t.seconds > 0)
                          .map((t) => (
                            <li key={t.id} className="py-2">
                              {t.title} · {sessionTime(t.start)} · Attended{" "}
                              {duration(t.seconds)}
                            </li>
                          ))}
                        {watched.map((l, i) => (
                          <li key={i} className="py-2">
                            {l.title} · {sessionTime(l.completed)}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href={
                        onAir
                          ? liveLink(c.id)
                          : entry && c.format === "live" && !past
                            ? learningLink(c.id) + "&tab=live"
                            : learningLink(
                                c.id,
                                stats.next?.videoId ? stats.next.id : undefined,
                              )
                      }
                      className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-mic-gold px-5 font-semibold text-night"
                    >
                      {onAir
                        ? "Enter live room"
                        : entry?.status === "confirmed" &&
                            c.format === "live" &&
                            !past
                          ? "Live sessions"
                          : ready
                            ? stats.remaining.length
                              ? stats.next.updated || stats.done
                                ? "Continue learning"
                                : "Start learning"
                              : "Review lessons"
                            : past
                              ? "View history"
                              : entry
                                ? "View registration"
                                : c.full_class
                                  ? "View waitlist"
                                  : "View class"}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            },
          )}
        </div>
      )}
    </div>
  );
}
