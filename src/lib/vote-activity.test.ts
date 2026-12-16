import { expect, test } from "vitest";
import {
  support,
  busyMinutes,
  filterRecords,
  voteLabel,
  type VoteRecord,
} from "./vote-activity";
const row: VoteRecord = {
  id: "test",
  round_id: "round",
  contestant_id: "artist",
  artist: "Example",
  title: "Round",
  show_slug: "dance-plus",
  season_id: "one",
  season_label: "Season",
  created_at: "2026-01-01T10:00:00Z",
  status: "counted",
  method: null,
  guest: false,
  currency: "SLE",
  fee: 0,
  code: null,
  paid_minor: 0,
};
test("support counts confirmed ballots and groups settled spending by currency", () => {
  const paid = { ...row, method: "Cash", fee: 10, paid_minor: 1000 };
  const result = support([
    row,
    paid,
    { ...paid, currency: "USD", season_id: "two" },
    { ...paid, status: "pending" },
    { ...paid, status: "refunded" },
    { ...paid, status: "unfulfilled" },
  ]);
  expect(result).toEqual({
    confirmed: 3,
    artists: 1,
    seasons: 2,
    paid: 2,
    free: 1,
    spending: new Map([
      ["SLE", 1000],
      ["USD", 1000],
    ]),
  });
});
test("report and export filters combine without exposing other records", () => {
  const guest = { ...row, guest: true, code: "FFP-ABC" };
  expect(
    filterRecords(
      [row, guest, { ...guest, status: "pending" }],
      new URLSearchParams("q=abc&source=guest&status=counted&artist=artist"),
    ),
  ).toEqual([guest]);
  expect(voteLabel({ ...row, status: "rejected" })).toContain("excluded");
});
test("busy minutes are informational only", () => {
  const rows = Array(10).fill(row);
  expect(busyMinutes(rows.slice(1)).size).toBe(0);
  expect(busyMinutes(rows).size).toBe(1);
  expect(support(rows).confirmed).toBe(10);
});
