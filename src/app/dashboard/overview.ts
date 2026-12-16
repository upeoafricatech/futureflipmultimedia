import { liveLink, type Slot } from "@/lib/live";
import type { MasterclassTopic } from "@/content/masterclass";
import type { Session, Enrollment } from "@/lib/programmes";
import { sessionTime } from "@/lib/programmes";
import { phase, shows, type Round, type Ballot } from "@/lib/voting";
import type { MemberTicket } from "@/lib/member-tickets";

type Input = {
  liveUnavailable?: boolean;
  classUnread?: number;
  schedule?: (Pick<Slot, "classId" | "start" | "title" | "status"> &
    Partial<Pick<Slot, "id" | "end">>)[];
  resume?: Pick<Feature, "title" | "href" | "detail">;
  now: number;
  topic?: MasterclassTopic | null;
  classes:
    | Pick<
        Session,
        "id" | "title" | "status" | "format" | "starts_at" | "session_url"
      >[]
    | null;
  registrations: Pick<Enrollment, "class_id" | "status">[] | null;
  rounds: Round[] | null;
  votes: Pick<Ballot, "round_id" | "contestant_id" | "status">[] | null;
  tickets:
    | Pick<
        MemberTicket,
        | "id"
        | "event_id"
        | "event"
        | "active"
        | "demo"
        | "label"
        | "history"
        | "ended"
        | "state"
      >[]
    | null;
  events:
    | {
        id: string;
        slug: string;
        title: string;
        starts_at: string | null;
        cancelled: boolean;
        ticket_demo: boolean;
        cover_path?: string | null;
        ends_at?: string | null;
        venue?: string | null;
        unread: boolean;
      }[]
    | null;
};
type Feature = {
  title: string;
  detail: string;
  action: string;
  href: string;
  image: string;
  starts?: string;
  play?: boolean;
};
export type Entry = {
  course?: string;
  kind: "event" | "class" | "vote";
  target: string;
  end?: string | null;
  venue?: string | null;
  demo?: boolean;
  cover?: string | null;
  title: string;
  detail: string;
  href: string;
  time: string;
};
const learning = "/images/rap-rampage/studio-desk.jpg";
const stage = "/images/rap-rampage/cypher-08.jpg";
const byTime = (a: Entry, b: Entry) => Date.parse(a.time) - Date.parse(b.time);
const states: Record<string, string> = {
  pending: "Awaiting payment",
  submitted: "Payment under review",
  confirmed: "Confirmed",
  waitlisted: "Waitlisted",
  rejected: "Check your payment reference",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

export function buildHome({
  liveUnavailable = false,
  classUnread = 0,
  now,
  schedule,
  resume,
  topic,
  classes,
  registrations,
  rounds,
  votes,
  tickets,
  events,
}: Input) {
  const agenda: Entry[] = [];
  const enrolled = new Map(registrations?.map((r) => [r.class_id, r.status]));
  const mine = (classes ?? []).filter((c) => enrolled.has(c.id));
  const current = mine.filter(
    (c) =>
      c.status !== "archived" &&
      !["cancelled", "refunded"].includes(enrolled.get(c.id)!),
  );
  const classLink = (id: string) => "/dashboard/classes?session=" + id;
  const times = (
    schedule ??
    current
      .filter((c) => c.format === "live" && c.starts_at)
      .map((c) => ({
        classId: c.id,
        id: undefined,
        end: undefined,
        start: c.starts_at!,
        title: c.title,
        status: "scheduled",
      }))
  )
    .filter(
      (t) =>
        enrolled.get(t.classId) === "confirmed" &&
        current.some((c) => c.id === t.classId) &&
        ["scheduled", "live"].includes(t.status),
    )
    .map((t) => ({
      id: t.classId,
      slot: t.id,
      end: t.end,
      title: t.title,
      starts_at: t.start,
      status: t.status,
    }))
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  const sessions = times.filter((t) => Date.parse(t.starts_at) >= now);
  for (const c of times.filter(
    (t) =>
      Date.parse(t.starts_at) >= now ||
      (t.status === "live" && (!t.end || Date.parse(t.end) > now)),
  ))
    agenda.push({
      kind: "class",
      course: c.id,
      target: c.slot ?? c.id,
      end: c.end,
      time: c.starts_at,
      title: c.title,
      detail:
        c.status === "live" && Date.parse(c.starts_at) <= now
          ? "Live now"
          : "Confirmed class",
      href: liveLink(c.id),
    });
  const ready = times.find(
    (t) =>
      t.status === "live" &&
      (!t.end || Date.parse(t.end) > now) &&
      Date.parse(t.starts_at) <= now,
  );
  const lesson = ready ?? sessions[0];
  const action = current.find((c) =>
    ["pending", "rejected"].includes(enrolled.get(c.id)!),
  );
  const ticketByEvent = new Map(
    (tickets ?? [])
      .filter((t) => t.active && !t.demo)
      .map((t) => [t.event_id, t]),
  );
  const ticketLink = (id: string) => "/dashboard/tickets?ticket=" + id;
  for (const t of ticketByEvent.values())
    agenda.push({
      kind: "event",
      target: t.event_id,
      end: t.event.ends_at,
      venue: t.event.venue,
      time: t.event.starts_at,
      cover: t.event.cover_path,
      title: t.event.title,
      detail: "Your ticket",
      href: ticketLink(t.id),
    });
  const open = (rounds ?? [])
    .filter((r) => phase(r, now) === "Open")
    .sort((a, b) => Date.parse(a.closes_at) - Date.parse(b.closes_at));
  const voted = new Map(votes?.map((v) => [v.round_id, v.status]));
  const available = open.filter((r) => votes && !voted.has(r.id));
  for (const r of available)
    agenda.push({
      kind: "vote",
      target: r.id,
      time: r.closes_at,
      title: r.title,
      detail: "Voting closes",
      href: "/dashboard/votes?round=" + r.id,
    });
  const featured = agenda.sort(byTime)[0];
  for (const e of events ?? []) {
    if (e.starts_at && !e.cancelled && !ticketByEvent.has(e.id))
      agenda.push({
        kind: "event",
        target: e.id,
        end: e.ends_at,
        venue: e.venue,
        time: e.starts_at,
        demo: e.ticket_demo,
        cover: e.cover_path,
        title: e.title,
        detail: e.ticket_demo ? "Demo event" : "Event",
        href: "/events/" + e.slug,
      });
  }
  const nextVote = available[0];
  let feature: Feature = {
    title: "Rap Rampage",
    detail: "Step into the cypher with artists from Sierra Leone.",
    href: "/dashboard/watch",
    action: "Watch performances",
    image: stage,
    play: true,
  };
  if (topic)
    feature = {
      title: topic.title,
      detail: topic.learn,
      href: "/masterclass",
      action: "Explore masterclasses",
      image: learning,
    };
  else if (lesson && lesson === ready)
    feature = {
      title: lesson.title,
      detail: "Confirmed class · " + sessionTime(lesson.starts_at),
      href: liveLink(lesson.id),
      action: "Enter live room",
      image: learning,
      play: true,
    };
  else if (action && (!lesson || Date.parse(lesson.starts_at!) > now + 3600000))
    feature = {
      title: action.title,
      detail: states[enrolled.get(action.id)!],
      href: classLink(action.id),
      action: "Review registration",
      image: learning,
    };
  else if (
    lesson &&
    (!featured ||
      featured.href === liveLink(lesson.id) ||
      Date.parse(lesson.starts_at!) <= now + 3600000)
  )
    feature = {
      title: lesson.title,
      detail: "Confirmed class · " + sessionTime(lesson.starts_at),
      starts: lesson.starts_at!,
      href: liveLink(lesson.id),
      action: "View class",
      image: learning,
    };
  else if (featured?.href.startsWith("/dashboard/tickets"))
    feature = {
      title: featured.title,
      detail: "Ticket confirmed · " + sessionTime(featured.time),
      href: featured.href,
      action: "View ticket",
      image: "/images/heroes/home.jpg",
    };
  else if (resume)
    feature = {
      ...resume,
      action: "Continue learning",
      image: learning,
      play: true,
    };
  else if (nextVote)
    feature = {
      title: nextVote.title,
      detail:
        shows[nextVote.show_slug] +
        " · Voting closes " +
        sessionTime(nextVote.closes_at),
      href: "/dashboard/votes?round=" + nextVote.id,
      action: "View ballot",
      image:
        nextVote.show_slug === "dance-plus"
          ? "/images/dance-plus/hero-collage.png"
          : stage,
    };
  const lastVote = votes?.[0];
  const round = rounds?.find((r) => r.id === lastVote?.round_id);
  const choice = round?.choices.find((c) => c.id === lastVote?.contestant_id);
  const pass = tickets?.find((t) => !t.demo && !t.history && !t.ended);
  const registration = action ?? lesson ?? current[0] ?? mine[0];
  const unread =
    events || classUnread
      ? (events?.filter((e) => e.unread).length ?? 0) + classUnread
      : undefined;
  return {
    feature,
    agenda: agenda.sort(byTime),
    activity: [
      {
        title: "Masterclasses",
        href: registration ? classLink(registration.id) : "/dashboard/classes",
        detail:
          !classes || !registrations
            ? null
            : registration
              ? registration.title +
                " · " +
                states[enrolled.get(registration.id)!]
              : classes.length
                ? "Explore available classes"
                : "View masterclasses",
      },
      {
        title: "My votes",
        href: "/dashboard/votes",
        detail:
          !votes || !rounds
            ? null
            : lastVote
              ? (choice?.name ?? round?.title ?? "Last vote") +
                " · " +
                {
                  counted: "Counted",
                  unfulfilled: "Payment needs attention",
                  refunded: "Refunded",
                  pending: "Under review",
                  rejected: "Rejected",
                }[lastVote.status]
              : open.length
                ? "Voting is open"
                : "No votes yet",
      },
      {
        title: "My tickets",
        href: pass ? ticketLink(pass.id) : "/dashboard/tickets",
        detail: !tickets
          ? null
          : pass
            ? pass.event.title + " · " + pass.label
            : "No upcoming tickets",
      },
      {
        title: "Notifications",
        href: "/dashboard/notifications",
        detail:
          unread === undefined
            ? null
            : unread
              ? unread + " unread " + (unread === 1 ? "update" : "updates")
              : "You're all caught up",
      },
    ],
    agendaIncomplete:
      liveUnavailable ||
      !events ||
      !rounds ||
      !votes ||
      !classes ||
      !registrations ||
      !tickets,
  };
}
export type Home = ReturnType<typeof buildHome>;
