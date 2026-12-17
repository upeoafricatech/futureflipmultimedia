import { z } from "zod";
import { slugSchema } from "./shows/schema";
export const statuses = [
  "pending",
  "counted",
  "rejected",
  "refunded",
  "unfulfilled",
] as const;
export const activitySchema = z.array(
  z.object({
    id: z.uuid(),
    round_id: z.uuid(),
    contestant_id: z.uuid(),
    artist: z.string(),
    title: z.string(),
    show_slug: slugSchema,
    season_id: z.uuid(),
    season_label: z.string(),
    created_at: z.iso.datetime({ offset: true }),
    status: z.enum(statuses),
    method: z.string().nullable(),
    guest: z.boolean(),
    currency: z.string(),
    fee: z.number(),
    code: z.string().nullable(),
    paid_minor: z.int().nonnegative(),
  }),
);
export type VoteRecord = z.infer<typeof activitySchema>[number];
export function voteLabel(v: { status: string; method?: string | null }) {
  switch (v.status) {
    case "counted":
      return "Vote counted";
    case "pending":
      return v.method === "Monime" || v.method === "Orange Web"
        ? "Awaiting payment confirmation"
        : "Payment under review";
    case "unfulfilled":
      return "Payment received · Vote not counted";
    case "refunded":
      return "Vote refunded";
    default:
      return !v.method
        ? "Vote excluded after review"
        : v.method === "Monime" || v.method === "Orange Web"
          ? "Checkout closed"
          : "Payment declined";
  }
}
export function support(rows: VoteRecord[]) {
  const counted = rows.filter((v) => v.status === "counted");
  const spending = new Map<string, number>();
  for (const v of counted)
    if (v.paid_minor)
      spending.set(v.currency, (spending.get(v.currency) ?? 0) + v.paid_minor);
  const free = counted.filter((v) => !v.fee).length;
  return {
    confirmed: counted.length,
    artists: new Set(counted.map((v) => v.contestant_id)).size,
    seasons: new Set(counted.map((v) => v.season_id)).size,
    free,
    paid: counted.length - free,
    spending,
  };
}
export function filterRecords(rows: VoteRecord[], q: URLSearchParams) {
  const search = q.get("q")?.trim().toLowerCase();
  return rows.filter(
    (v) =>
      (!q.get("status") || v.status === q.get("status")) &&
      (!q.get("source") ||
        (v.guest ? "guest" : "member") === q.get("source")) &&
      (!q.get("artist") || q.get("artist") === v.contestant_id) &&
      (!search ||
        [v.artist, v.id, v.code, v.method]
          .join(" ")
          .toLowerCase()
          .includes(search)),
  );
}
export function busyMinutes(rows: VoteRecord[]) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const minute = row.created_at.slice(0, 16);
    counts.set(minute, (counts.get(minute) ?? 0) + 1);
  }
  return new Set([...counts].filter(([, n]) => n >= 10).map(([time]) => time));
}
