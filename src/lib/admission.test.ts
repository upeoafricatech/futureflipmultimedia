import { expect, it } from "vitest";
import {
  admission,
  lookup,
  rosterCsv,
  reference,
  type Attendee,
} from "./admission";
import { ticketQR } from "./tickets";
const row: Attendee = {
  id: "40000000-0000-4000-8000-000000001451",
  source: "pass",
  buyer: "Member",
  name: "=1+1",
  phone: null,
  company: null,
  email: "test@example.org",
  tier: "VIP",
  quantity: 1,
  amount: 50,
  currency: "SLE",
  code: null,
  state: "issued",
  demo: false,
  checked: null,
  operator: null,
  voided: null,
  invalidator: null,
  reason: null,
  created: "2026-12-12",
  issued: true,
  method: "Cash",
};
const host = "https://console.example.org";
it("matches scoped QR links and unique references only", () => {
  expect(lookup([row], ticketQR(row.id, false, host), host)).toBe(row);
  expect(lookup([row], reference(row).toLowerCase(), host)).toBe(row);
  for (const value of [
    ticketQR(row.id, true, host),
    ticketQR(row.id, false, host + ".other"),
    host + "/console/ticket/" + reference(row),
  ])
    expect(lookup([row], value, host)).toBeNull();
  expect(
    lookup(
      [row, { ...row, id: row.id.replace("8000", "8001") }],
      reference(row),
      host,
    ),
  ).toBeNull();
  expect(lookup([], reference(row), host)).toBeNull();
});
it("only presents usable tickets for admission", () => {
  expect(admission(row, false)).toBe("Ready");
  expect(admission(row, true)).toBe("Unavailable");
  for (const change of [
    { voided: "yesterday" },
    { checked: "yesterday" },
    { demo: true },
    { state: "rejected" },
    { state: "pending" },
    { state: "review" },
  ])
    expect(admission({ ...row, ...change }, false)).not.toBe("Ready");
  expect(rosterCsv([row], false)).toContain("'=1+1");
});
