import { it, expect } from "vitest";
import {
  ticketVenue,
  ticketQR,
  ticketReference,
  demoAvailable,
  ticketTiers,
  availability,
  ticketPrice,
} from "./tickets";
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

it("prints a short reference and keeps demo QR codes out of admission", () => {
  const host = "https://console.futureflipmultimedia.com";
  expect(ticketReference(tier.id)).toBe("FF-4000-0000-1455");
  expect(ticketQR(tier.id, true, host)).toBe(
    "FutureFlip DEMO / NO ADMISSION / FF-4000-0000-1455",
  );
  expect(ticketQR(tier.id, false, host)).toBe(
    host + "/console/ticket/" + tier.id,
  );
});
it("limits simulated checkout to open, published demo inventory", () => {
  const event = {
    ticket_demo: true,
    cancelled: false,
    registration_closes_at: null,
    ends_at: null,
    starts_at: tier.closes,
  };
  const now = Date.parse(tier.opens);
  expect(demoAvailable(event, tier, 0, now)).toBe(true);
  expect(demoAvailable(event, tier, 2, now)).toBe(false);
  expect(demoAvailable({ ...event, ticket_demo: false }, tier, 0, now)).toBe(
    false,
  );
  expect(demoAvailable({ ...event, cancelled: true }, tier, 0, now)).toBe(
    false,
  );
  expect(
    demoAvailable(
      { ...event, registration_closes_at: tier.opens },
      tier,
      0,
      now,
    ),
  ).toBe(false);
});

it("only labels online events as online without a venue", () => {
  expect(ticketVenue({ venue: "", mode: "online" })).toBe("Online");
  expect(ticketVenue({ venue: null })).toBe("Venue to be announced");
  expect(ticketVenue({ venue: " Hall ", mode: "hybrid" })).toBe("Hall");
});

it("requires a separate sales quantity per paid tier and permits explicit unlimited free entry", () => {
  const start = Date.parse(tier.opens);
  for (const limit of [null, undefined, 0, 1.5, 1000001])
    expect(ticketTiers.safeParse([{ ...tier, limit }]).success).toBe(false);
  const [free] = ticketTiers.parse([{ ...tier, price: 0, limit: null }]);
  expect(availability(free, 2000000, start)).toBeNull();
  expect(availability({ ...tier, limit: 150 }, 1, start)).toBeNull();
  expect(availability({ ...tier, limit: 150 }, 150, start)).toBe("Sold out");
});
