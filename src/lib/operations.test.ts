import { test, expect } from "vitest";
import { compareDays, csvReport } from "./operations";
const series = Array.from({ length: 60 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
  label: "",
  signups: i,
  enquiries: 0,
  tickets: 2,
  guestTickets: 1,
  admissions: 1,
  votes: 4,
  enrolments: 0,
  completions: 0,
  applications: 0,
}));
test.each([7, 14, 30] as const)("compares adjacent %i-day periods", (days) => {
  const report = compareDays(series, days, true);
  expect(report.rows[0].delta).toBe(days * days);
  expect(report.rows[2].total).toBe(days * 2);
  expect(csvReport(report).split("\r\n")).toHaveLength(2 * days + 1);
});
test("sales exports omit restricted metrics", () => {
  expect(csvReport(compareDays(series, 7, false))).not.toMatch(
    /votes|applications|enrolments/i,
  );
});
