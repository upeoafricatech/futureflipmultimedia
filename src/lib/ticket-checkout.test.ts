import { it, expect } from "vitest";
import { ticketCheckoutMethods } from "./tickets";
it("delegates wallet selection to hosted checkout for members and guests", () => {
  const mixed = ["Orange Money", "Monime", "Cash"];
  expect(ticketCheckoutMethods(mixed, false, true)).toEqual(["Monime"]);
  expect(ticketCheckoutMethods(mixed, false, false)).toEqual([]);
  expect(ticketCheckoutMethods(mixed, true, false)).toEqual(mixed);
  expect(ticketCheckoutMethods(["Cash"], false, true)).toEqual(["Cash"]);
});
