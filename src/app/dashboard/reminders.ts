import type { Entry } from "./overview";
export const choices = [
  { minutes: 15, label: "15 minutes before" },
  { minutes: 60, label: "1 hour before" },
  { minutes: 1440, label: "1 day before" },
];
export type Setting = {
  kind: string;
  target: string;
  minutes: number;
  read_for: number | null;
};
export function key(item: Pick<Setting, "kind" | "target">) {
  return item.kind + ":" + item.target;
}
export function reminderState(
  entries: Entry[],
  settings: Setting[],
  now: number,
) {
  const prefs = new Map(settings.map((s) => [key(s), s]));
  const due = [];
  let next: number | undefined;
  for (const e of entries) {
    const s = prefs.get(key(e));
    const time = Date.parse(e.time);
    if (!s || e.demo || time <= now) continue;
    const stamp = time - s.minutes * 60000;
    next = Math.min(next ?? Infinity, stamp > now ? stamp : time);
    if (stamp <= now) due.push({ ...e, stamp, unread: s.read_for !== stamp });
  }
  return { due, next };
}

export function classNotices<
  T extends { course: string; kind: string; starts: string | null },
>(updates: T[], due: Entry[]) {
  return updates.filter(
    (item) =>
      item.kind !== "soon" &&
      !(
        item.kind === "scheduled" &&
        item.starts &&
        due.some(
          (e) =>
            e.kind === "class" &&
            e.course === item.course &&
            Date.parse(e.time) === Date.parse(item.starts!),
        )
      ),
  );
}
