import { it, expect } from "vitest";
import { offlineDraft, paymentNote, paymentOptions } from "./offline";
import { ticketCheckoutMethods } from "./tickets";
const offline = { "Orange Money": "Use USSD", Cash: "Ask for a receipt" };
it("offers the same offline options with and without Monime", () => {
  expect(paymentOptions(true, offline)).toEqual([
    "Monime",
    "Orange Money",
    "Cash",
  ]);
  expect(paymentOptions(false, offline)).toEqual(["Orange Money", "Cash"]);
  expect(paymentOptions(false, {})).toEqual([]);
  expect(paymentNote(offline, "Cash", "")).toBe("Ask for a receipt");
});
it("applies owner settings to real events and leaves demos alone", () => {
  expect(ticketCheckoutMethods(["Monime"], false, false, "", offline)).toEqual([
    "Orange Money",
    "Cash",
  ]);
  expect(ticketCheckoutMethods(["Monime"], false, true, "", offline)).toEqual([
    "Monime",
    "Orange Money",
    "Cash",
  ]);
  expect(ticketCheckoutMethods(["Cash"], false, true, "old", {})).toEqual([
    "Monime",
  ]);
  expect(ticketCheckoutMethods(["Monime"], true, false, "", offline)).toEqual([
    "Monime",
  ]);
});
it("requires instructions for each enabled method", () => {
  const off = { enabled: false, instructions: "" };
  const settings = { Cash: off, Afrimoney: off, "Orange Money": off };
  expect(offlineDraft.safeParse(settings).success).toBe(true);
  expect(
    offlineDraft.safeParse({
      ...settings,
      Cash: { enabled: true, instructions: "  " },
    }).success,
  ).toBe(false);
});
