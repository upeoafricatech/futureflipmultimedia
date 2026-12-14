import { expect, it } from "vitest";
import { decision, parseFilters, csvLine, minor, pathFor } from "./model";
const base = {
  code: "FFP-0000000000000011",
  revision: 1,
  checked: true,
  action: "approve",
  reason: "",
  refund: "",
  value: "12.01",
};
it("requires explicit verification and exact minor units", () => {
  expect(minor("12.01")).toBe(1201);
  expect(minor("1.5")).toBe(150);
  expect(decision.safeParse(base).success).toBe(true);
  for (const change of [
    { checked: false },
    { value: "1e5" },
    { value: "3.141" },
    { action: "refund" },
    { action: "reject" },
  ])
    expect(decision.safeParse({ ...base, ...change }).success).toBe(false);
});
it("preserves scoped filters and rejects inverted dates", () => {
  expect(parseFilters({ from: "2026-01-02", to: "2026-01-01" }).success).toBe(
    false,
  );
  expect(pathFor({ buyer: "guest", method: "Orange Money" }, 2)).toContain(
    "buyer=guest&method=Orange+Money&page=2",
  );
  expect(parseFilters({ buyer: "guest", q: "", offset: 999 }).data).toEqual({
    buyer: "guest",
  });
});
it("quotes report values and prevents spreadsheet formula interpretation", () => {
  expect(csvLine(['A,"B"', " =1+2", null])).toBe('"A,""B""","\' =1+2",""\r\n');
});
