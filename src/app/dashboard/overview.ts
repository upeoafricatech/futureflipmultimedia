import type { MasterclassTopic } from "@/content/masterclass";
import type { Session, Enrollment } from "@/lib/programmes";
import { sessionTime } from "@/lib/programmes";
import { phase, shows, type Round, type Ballot } from "@/lib/voting";
import type { MemberTicket } from "@/lib/member-tickets";

type Input = {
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
        starts_at: string;
        cancelled: boolean;
        ticket_demo: boolean;
        cover_path?: string | null;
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
type Entry = {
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
  now,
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
  const sessions = current
    .filter(
      (c) =>
        c.format === "live" &&
        c.starts_at &&
        enrolled.get(c.id) === "confirmed" &&
        Date.parse(c.starts_at) >= now,
    )
    .sort((a, b) => Date.parse(a.starts_at!) - Date.parse(b.starts_at!));
  for (const c of sessions)
    agenda.push({
      time: c.starts_at!,
      title: c.title,
      detail: "Confirmed class",
      href: classLink(c.id),
    });
  // The provider exposes a join URL at the scheduled start, but no live/end signal.
  const ready = current.find(
    (c) =>
      c.format === "live" &&
      c.session_url &&
      c.starts_at &&
      Date.parse(c.starts_at) <= now &&
      c.starts_at.slice(0, 10) === new Date(now).toISOString().slice(0, 10) &&
      enrolled.get(c.id) === "confirmed",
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
  for (const r of open)
    agenda.push({
      time: r.closes_at,
      title: r.title,
      detail: "Voting closes",
      href: "/vote/" + r.id,
    });
  const featured = agenda
    .sort(byTime)
    .find(
      (item) =>
        !item.href.startsWith("/vote/") ||
        available.some((r) => item.href === "/vote/" + r.id),
    );
  for (const e of events ?? []) {
    if (!e.cancelled && !ticketByEvent.has(e.id))
      agenda.push({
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
  else if (lesson && lesson.id === ready?.id && lesson.session_url)
    feature = {
      title: lesson.title,
      detail: "Confirmed class · " + sessionTime(lesson.starts_at),
      href: lesson.session_url,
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
      featured.href === classLink(lesson.id) ||
      Date.parse(lesson.starts_at!) <= now + 3600000)
  )
    feature = {
      title: lesson.title,
      detail: "Confirmed class · " + sessionTime(lesson.starts_at),
      starts: lesson.starts_at!,
      href: classLink(lesson.id),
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
  else if (nextVote)
    feature = {
      title: nextVote.title,
      detail:
        shows[nextVote.show_slug] +
        " · Voting closes " +
        sessionTime(nextVote.closes_at),
      href: "/vote/" + nextVote.id,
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
  const unread = events?.filter((e) => e.unread).length;
  return {
    feature,
    agenda: agenda.slice(0, 4).sort(byTime),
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
              ? unread +
                " unread event " +
                (unread === 1 ? "update" : "updates")
              : "You're all caught up",
      },
    ],
    agendaIncomplete:
      !events || !rounds || !classes || !registrations || !tickets,
  };
}
export type Home = ReturnType<typeof buildHome>;
