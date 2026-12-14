import { expect, it } from "vitest";
import { classNotices, reminderState } from "./reminders";
import { calendar } from "@/lib/calendar";
import type { Entry } from "./overview";
const start = Date.UTC(2027, 0, 1, 12);
const entry: Entry = {
  kind: "event",
  target: "id",
  time: new Date(start).toISOString(),
  title: "Studio",
  detail: "Event",
  href: "/events/studio",
};
const setting = {
  kind: entry.kind,
  target: entry.target,
  minutes: 15,
  read_for: null,
};
const stamp = start - 900000;
it("delivers once per scheduled time and follows changes", () => {
  expect(reminderState([entry], [setting], stamp - 1)).toEqual({
    next: stamp,
    due: [],
  });
  expect(reminderState([entry], [setting], stamp).due[0].unread).toBe(true);
  const read = { ...setting, read_for: stamp };
  expect(reminderState([entry], [read], stamp).due[0].unread).toBe(false);
  const moved = { ...entry, time: new Date(start + 60000).toISOString() };
  expect(reminderState([moved], [read], stamp).due).toHaveLength(0);
  expect(reminderState([moved], [read], stamp + 60000).due[0].unread).toBe(
    true,
  );
  expect(reminderState([entry], [setting], start).due).toHaveLength(0);
});
it("ignores cancelled, missing, demo and unselected dates", () => {
  for (const entries of [
    [],
    [{ ...entry, demo: true }],
    [{ ...entry, kind: "class" as const }],
  ])
    expect(reminderState(entries, [setting], stamp).due).toHaveLength(0);
  expect(reminderState([entry], [], stamp).due).toHaveLength(0);
});
it("exports the selected lead time in calendar files", () => {
  const date = {
    title: "Studio",
    id: "event",
    start: entry.time,
    end: null,
    venue: null,
  };
  expect(decodeURIComponent(calendar(date))).not.toContain("VALARM");
  expect(decodeURIComponent(calendar({ ...date, minutes: 60 }))).toContain(
    "TRIGGER:-PT60M",
  );
});

it("uses one session reminder without hiding cancellations or other classes", () => {
  const updates = ["scheduled", "soon", "cancelled_session", "live"].map(
    (kind) => ({ course: "a", kind, starts: entry.time }),
  );
  const other = { ...updates[0], course: "b" };
  expect(
    classNotices(
      [...updates, other],
      [{ ...entry, kind: "class", course: "a" }],
    ),
  ).toEqual([updates[2], updates[3], other]);
  expect(classNotices(updates, [])).not.toContain(updates[1]);
});
