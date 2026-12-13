import { it, expect } from "vitest";
import { ticketStatus } from "./ticket-status";
const show = {
  starts_at: "2030-01-01T18:00:00Z",
  ends_at: "2030-01-02T20:00:00Z",
  cancelled: false,
};
const before = Date.parse("2030-01-02T19:59:00Z");
const midnight = Date.parse("2030-01-03T00:00:00Z");
it("keeps multi-day tickets visible through the final Freetown day", () => {
  expect(ticketStatus("issued", show, true, before).active).toBe(true);
  expect(ticketStatus("issued", show, true, midnight - 1)).toMatchObject({
    active: false,
    history: false,
    label: "Event ended",
  });
  expect(ticketStatus("issued", show, true, midnight)).toMatchObject({
    active: false,
    history: true,
    label: "Event ended",
  });
});
it("expires a ticket with no end time at the next Freetown midnight", () => {
  const event = { ...show, ends_at: null };
  expect(ticketStatus("issued", event, true, midnight - 86400001).active).toBe(
    true,
  );
  expect(ticketStatus("issued", event, true, midnight - 86400000).history).toBe(
    true,
  );
});
it("counts only usable tickets", () => {
  expect(ticketStatus("used", show, true, before)).toMatchObject({
    active: false,
    history: false,
    label: "Checked in",
  });
  expect(ticketStatus("review", show, true, before).active).toBe(false);
  expect(ticketStatus("rejected", show, true, before).history).toBe(true);
  expect(ticketStatus("issued", show, false, before)).toMatchObject({
    active: false,
    history: true,
  });
  expect(
    ticketStatus("issued", { ...show, cancelled: true }, true, before),
  ).toMatchObject({ active: false, history: true, label: "Cancelled" });
});
