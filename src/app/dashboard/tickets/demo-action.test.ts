import { beforeEach, expect, it, vi } from "vitest";
import { simulateTicket } from "./demo-action";

const mocks = vi.hoisted(() => ({
  claims: vi.fn(),
  event: vi.fn(),
  rpc: vi.fn(),
  store: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getClaims: mocks.claims }));
vi.mock("@/lib/events", () => ({ getEvent: mocks.event }));
vi.mock("@/lib/console-supabase/server", () => ({
  createPublicClient: () => ({ rpc: mocks.rpc }),
}));
vi.mock("@/lib/demo-ticket", () => ({ storeDemo: mocks.store }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(path);
  },
}));

const tier = {
  id: "40000000-0000-4000-8000-000000001455",
  name: "VIP",
  price: 250,
  description: "",
  opens: null,
  closes: null,
  limit: 10,
};
const event = {
  id: "40000000-0000-4000-8000-000000001456",
  slug: "sample",
  title: "Sample",
  ticket_demo: true,
  cancelled: false,
  starts_at: "2099-01-01T00:00:00Z",
  ticket_methods: ["Orange Money"],
  ticket_tiers: [tier],
};
function submit(patch: Record<string, string> = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    event: event.id,
    slug: event.slug,
    tier: tier.id,
    role: "member",
    price: "250",
    method: "Orange Money",
    holder: "Test Guest",
    ...patch,
  }))
    form.set(key, value);
  return simulateTicket("", form);
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.claims.mockResolvedValue({
    sub: "member-1",
    email: "member@example.org",
  });
  mocks.event.mockResolvedValue(event);
  mocks.rpc.mockResolvedValue({ data: [], error: null });
});
it("binds member samples to the signed-in identity and keeps the selected tier", async () => {
  await expect(submit({ owner: "other" })).rejects.toThrow(
    "/dashboard/tickets?event=sample&tier=" + tier.id + "&demo=ready",
  );
  expect(mocks.store).toHaveBeenCalledWith(
    expect.objectContaining({ owner: "member-1", price: 250, tier: tier.id }),
  );
});
it("issues a guest sample without storing the contact address or creating a member", async () => {
  mocks.claims.mockResolvedValue(null);
  await expect(
    submit({ role: "guest", email: "guest@example.org" }),
  ).rejects.toThrow("/events/sample/checkout?tier=" + tier.id + "&demo=ready");
  expect(mocks.store.mock.calls[0][0].owner).toBe("guest");
  expect(mocks.store.mock.calls[0][0]).not.toHaveProperty("email");
});
it("rejects expired member sessions and incomplete guest forms", async () => {
  mocks.claims.mockResolvedValue(null);
  expect(await submit()).toContain("sign-in");
  expect(await submit({ role: "guest" })).toContain("sign-in");
  expect(mocks.store).not.toHaveBeenCalled();
});
it("rechecks the event, tier, price, method and stock on the server", async () => {
  expect(await submit({ price: "1" })).toContain("changed");
  expect(await submit({ tier: event.id })).toContain("changed");
  expect(await submit({ method: "Monime" })).toContain("payment method");
  mocks.event.mockResolvedValueOnce({ ...event, ticket_demo: false });
  expect(await submit()).toContain("changed");
  mocks.rpc.mockResolvedValue({ data: [{ tier_id: tier.id, reserved: 10 }] });
  expect(await submit()).toContain("changed");
  expect(mocks.store).not.toHaveBeenCalled();
});
