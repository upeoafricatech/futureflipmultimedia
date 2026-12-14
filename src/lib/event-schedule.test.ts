import { it, expect } from "vitest";
import { eventSchema, publicationState, eventState } from "./event-schedule";
import { formatEventWhen } from "@/components/events/utils";
import { fromFreetownInput } from "@/components/admin/events/time";

const start = "2030-01-10T17:00:00.000Z",
  end = "2030-01-10T20:00:00.000Z";
const base = {
  title: "Event",
  slug: "event",
  summary: "",
  category: "",
  body: "",
  mode: "in_person",
  venue: "",
  action_url: "/watch/live",
  starts_at: start,
  ends_at: end,
  registration_closes_at: null,
  cover_path: "",
  gallery: [],
  speakers: [],
  agenda: [],
  meta_title: "",
  meta_description: "",
  cancelled: false,
  publication: "draft",
  publishAt: null,
};
it("uses Freetown time on the editor and public schedule", () => {
  expect(fromFreetownInput("2030-01-10T17:00")).toBe(start);
  expect(formatEventWhen(start, end)).toContain("17:00 to 20:00 GMT");
});
it("rejects backwards dates, missing schedules and unsafe links", () => {
  expect(eventSchema.safeParse(base).success).toBe(true);
  for (const change of [
    { ends_at: start },
    { publication: "scheduled" },
    { action_url: "//example.org" },
    { action_url: "javascript:alert(1)" },
    { registration_closes_at: "2030-01-11T10:00:00Z" },
  ])
    expect(eventSchema.safeParse({ ...base, ...change }).success).toBe(false);
});
it("keeps publishing independent of event timing and cancellation", () => {
  const now = Date.parse(start);
  expect(publicationState(null, now)).toBe("draft");
  expect(publicationState(end, now)).toBe("scheduled");
  expect(publicationState(start, now)).toBe("published");
  expect(eventState(base, now - 1)).toBe("Upcoming");
  expect(eventState(base, now)).toBe("In progress");
  expect(eventState(base, Date.parse(end))).toBe("Past");
  expect(eventState({ ...base, cancelled: true }, now)).toBe("Cancelled");
});

it("publishes undated announcements without inventing a date or opening ticket sales", () => {
  const planned = {
    ...base,
    starts_at: null,
    ends_at: null,
    publication: "published",
  };
  expect(eventSchema.safeParse(planned).success).toBe(true);
  expect(eventState(planned)).toBe("Planned");
  expect(eventState({ ...planned, cancelled: true })).toBe("Cancelled");
  expect(formatEventWhen(null)).toBe("Date and time to be announced");
  for (const change of [
    { ends_at: end },
    { registration_closes_at: start },
    { ticket_methods: ["Monime"] },
  ])
    expect(eventSchema.safeParse({ ...planned, ...change }).success).toBe(
      false,
    );
});
