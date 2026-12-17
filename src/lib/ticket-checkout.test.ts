import { it, expect } from "vitest";
import { ticketCheckoutMethods } from "./tickets";
it("delegates wallet selection to hosted checkout for members and guests", () => {
  const mixed = ["Orange Money", "Monime", "Cash"];
  expect(ticketCheckoutMethods(mixed, false, true)).toEqual(["Monime"]);
  expect(ticketCheckoutMethods(mixed, false, false)).toEqual([]);
  expect(ticketCheckoutMethods(mixed, true, false)).toEqual(mixed);
  expect(
    ticketCheckoutMethods(["Cash"], false, true, "Pay at the office"),
  ).toEqual(["Monime", "Cash"]);
});

it("requires instructions for manual payments and keeps demos separate", () => {
  expect(ticketCheckoutMethods(["Cash"], false, false, "  ")).toEqual([]);
  expect(
    ticketCheckoutMethods(
      ["Orange Money"],
      false,
      false,
      "Use the event reference",
    ),
  ).toEqual(["Orange Money"]);
  expect(ticketCheckoutMethods(["Monime"], true, false)).toEqual(["Monime"]);
});
