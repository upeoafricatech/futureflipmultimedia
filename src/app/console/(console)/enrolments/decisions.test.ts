import { expect, it } from "vitest";
import { availableActions } from "./decisions";
it("only reviews submitted payments for open or closed classes", () => {
  expect(availableActions("submitted", 10, "open")).toEqual([
    "confirmed",
    "rejected",
  ]);
  expect(availableActions("submitted", 10, "archived")).toEqual([]);
  expect(availableActions("pending", 10, "open")).toEqual(["cancelled"]);
  expect(availableActions("rejected", 10, "open")).toEqual(["cancelled"]);
});
it("distinguishes a paid refund from releasing a free place", () => {
  expect(availableActions("confirmed", 10, "closed")).toEqual(["refunded"]);
  expect(availableActions("confirmed", 0, "closed")).toEqual(["cancelled"]);
  for (const status of ["cancelled", "refunded", "unknown"])
    expect(availableActions(status, 10, "open")).toEqual([]);
});
it("offers seats only on eligible waitlists", () => {
  expect(availableActions("waitlisted", 10, "closed")).toEqual([
    "admit",
    "cancelled",
  ]);
  expect(availableActions("waitlisted", 0, "archived")).toEqual(["cancelled"]);
});
