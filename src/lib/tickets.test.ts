import { it, expect } from "vitest";
import { ticketTiers, availability, ticketPrice } from "./tickets";
const tier = {
  id: "40000000-0000-4000-8000-000000001455",
  name: "Early bird",
  description: "",
  price: 50,
  limit: 2,
  opens: "2030-01-01T00:00:00.000Z",
  closes: "2030-01-02T00:00:00.000Z",
};
it("respects Freetown sales windows and ticket caps", () => {
  const start = Date.parse(tier.opens);
  expect(availability(tier, 0, start - 1)).toBe("Coming soon");
  expect(availability(tier, 1, start)).toBeNull();
  expect(availability(tier, 2, start)).toBe("Sold out");
  expect(availability(tier, 0, Date.parse(tier.closes))).toBe("Sales ended");
});
it("shows free tickets and Sierra Leone leones", () => {
  expect(ticketPrice(0)).toBe("Free");
  expect(ticketPrice(250)).toBe("SLE 250.00");
});
it("prevents duplicate options, negative prices and invalid windows", () => {
  expect(ticketTiers.safeParse([tier]).success).toBe(true);
  expect(ticketTiers.safeParse([tier, tier]).success).toBe(false);
  for (const patch of [
    { price: -1 },
    { price: 1.234 },
    { limit: 0 },
    { closes: tier.opens },
  ])
    expect(ticketTiers.safeParse([{ ...tier, ...patch }]).success).toBe(false);
});
