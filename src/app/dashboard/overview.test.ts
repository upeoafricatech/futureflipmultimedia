import { it, expect } from "vitest";
import { buildHome } from "./overview";

const now = Date.UTC(2026, 0, 1, 12);
const start = new Date(now + 1800000).toISOString();
const input: Parameters<typeof buildHome>[0] = {
  now,
  classes: [],
  registrations: [],
  tickets: [],
  events: [],
  votes: [],
  rounds: [],
};
const live = {
  id: "lesson",
  format: "live",
  title: "Studio",
  status: "open",
  starts_at: start,
  session_url: null,
} as const;
const enrolled = {
  ...input,
  classes: [live],
  registrations: [{ class_id: live.id, status: "confirmed" }],
};
it("keeps undated announcements out of the timed agenda", () => {
  const home = buildHome({
    ...input,
    events: [
      {
        id: "planned",
        title: "Final",
        slug: "final",
        starts_at: null,
        cancelled: false,
        ticket_demo: false,
        unread: true,
      },
    ],
  });
  expect(home.agenda).toHaveLength(0);
});
it("does not imply bookings for a new member or unavailable data", () => {
  expect(buildHome(input).feature.href).toBe("/dashboard/watch");
  const home = buildHome({ ...input, tickets: null, events: null });
  expect(home.agendaIncomplete).toBe(true);
  expect(
    home.activity.find((a) => a.title === "My tickets")?.detail,
  ).toBeNull();
});
it("counts down to a confirmed session and only offers a room once available", () => {
  expect(buildHome(enrolled).feature.starts).toBe(start);
  const started = {
    ...enrolled,
    now: now + 3600000,
    schedule: [
      { classId: live.id, title: live.title, start, status: "live" as const },
    ],
    classes: [{ ...live, session_url: "https://example.org/room" }],
  };
  expect(buildHome(started).feature.href).toBe(
    "/dashboard/classes?session=lesson&tab=live",
  );
  for (const status of ["pending", "cancelled", "waitlisted", "refunded"]) {
    expect(
      buildHome({ ...started, registrations: [{ class_id: live.id, status }] })
        .feature.href,
    ).not.toContain("tab=live");
  }
});
it("shows payment actions without exposing references", () => {
  const home = buildHome({
    ...enrolled,
    registrations: [{ class_id: live.id, status: "pending" }],
  });
  expect(home.feature.action).toBe("Review registration");
  expect(home.agenda).toHaveLength(0);
});
it("offers an open round until a member has voted", () => {
  const round = {
    id: "r",
    title: "Round",
    show_slug: "rap-rampage",
    season_id: "s",
    season_label: "Season",
    opens_at: new Date(now - 1).toISOString(),
    closes_at: start,
    fee: 0,
    currency: "SLE",
    instructions: "",
    published: true,
    show_results: false,
    revision: 1,
    choices: [],
  } as const;
  const data = { ...input, rounds: [{ ...round, choices: [] }] };
  expect(buildHome(data).feature.href).toBe("/dashboard/votes?round=r");
  expect(
    buildHome({
      ...data,
      votes: [{ round_id: "r", contestant_id: "c", status: "counted" }],
    }).feature.href,
  ).not.toBe("/dashboard/votes?round=r");
});
it("links a booked event once, prioritising the member ticket", () => {
  const event = {
    id: "e",
    title: "Show",
    starts_at: start,
    ends_at: null,
    cancelled: false,
    slug: "show",
    ticket_demo: false,
    unread: true,
    cover_path: null,
    venue: "",
  };
  const home = buildHome({
    ...input,
    events: [event],
    tickets: [
      {
        id: "t",
        event_id: "e",
        active: true,
        demo: false,
        event,
        state: "issued",
        ended: false,
        history: false,
        label: "Active",
      },
    ],
  });
  expect(home.agenda).toHaveLength(1);
  expect(home.feature.href).toBe("/dashboard/tickets?ticket=t");
});

it("includes class reminders in the member notification count", () => {
  const home = buildHome({ ...input, classUnread: 2 });
  expect(home.activity.find((a) => a.title === "Notifications")?.detail).toBe(
    "2 unread updates",
  );
});

it("sorts all dates before the home preview and keeps repeated lessons distinct", () => {
  const slots = ["a", "b"].map((id, i) => ({
    id,
    classId: live.id,
    start: new Date(now + (i + 5) * 3600000).toISOString(),
    status: "scheduled" as const,
    title: "Studio",
  }));
  const events = [4, 3, 2, 1].map((i) => ({
    id: String(i),
    slug: "event-" + i,
    title: "Show",
    starts_at: new Date(now + i * 3600000).toISOString(),
    ticket_demo: false,
    unread: false,
    cancelled: false,
  }));
  expect(
    buildHome({ ...enrolled, events, schedule: slots }).agenda.map(
      (e) => e.target,
    ),
  ).toEqual(["1", "2", "3", "4", "a", "b"]);
  expect(
    buildHome({
      ...enrolled,
      events: events.map((e) => ({ ...e, cancelled: true })),
      schedule: slots.map((s) => ({ ...s, status: "cancelled" })),
    }).agenda,
  ).toHaveLength(0);
});
