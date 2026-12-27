import { beforeEach, afterEach, expect, it, vi } from "vitest";
import {
  access,
  startBrowser,
  book,
  guestVote,
  leave,
  resendTicket,
} from "./actions";
import { digest, guestHistory } from "@/lib/guest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  send: vi.fn(),
  claims: vi.fn(),
  verify: vi.fn(),
  jar: new Map<string, string>(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({
    get: (k: string) => ({ value: mocks.jar.get(k) }),
    set: (k: string, v: string) => mocks.jar.set(k, v),
    delete: (k: string) => mocks.jar.delete(k),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Error(url);
  },
}));
vi.mock("@/lib/events", () => ({ manualTicketEnabled: async () => false }));
vi.mock("@/lib/auth", () => ({ getClaims: mocks.claims }));
vi.mock("@/lib/verified-forms", () => ({
  formsService: () => ({ rpc: mocks.rpc }),
}));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("@/lib/turnstile", () => ({
  formVerified: mocks.verify,
  verifyTurnstile: vi.fn(),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mocks.send };
  },
}));
const empty = { id: "", error: "" };
const event = "40000000-0000-4000-8000-000000001450",
  tier = "40000000-0000-4000-8000-000000001455",
  email = "guest@example.org";
function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}
beforeEach(() => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
  vi.stubEnv("RESEND_API_KEY", "test-only");
  vi.resetAllMocks();
  mocks.jar.clear();
  mocks.verify.mockResolvedValue(true);
  mocks.send.mockResolvedValue({ data: { id: "sent" } });
  mocks.rpc.mockResolvedValue({ data: true });
});
afterEach(() => {
  vi.unstubAllEnvs();
});
async function verify() {
  const request = await access(empty, form({ email: email.toUpperCase() }));
  expect(request.id).toBeTruthy();
  const mail = mocks.send.mock.calls[0][0];
  expect(mail.to).toBe(email);
  const code = mail.text.match(/\d{8}/)[0];
  expect(mocks.rpc.mock.calls[0][1].p.code).toBe(
    digest(request.id + ":" + code),
  );
  expect(mocks.jar.size).toBe(0);
  expect(await access(request, form({ id: request.id, code }))).toEqual(empty);
  expect(mocks.jar.size).toBe(1);
}
it("emails a verified guest, ignores substituted email, and revokes guest access", async () => {
  await verify();
  mocks.rpc.mockResolvedValueOnce({ data: tier }).mockResolvedValueOnce({
    data: { email, title: "Sound & Motion", status: "demo" },
  });
  await expect(
    book(
      "",
      form({
        event,
        tier,
        holder: "Alex",
        price: "250",
        method: "Cash",
        demo: "true",
        email: "other@example.org",
      }),
    ),
  ).rejects.toThrow("/guest?order=FF-4000-0000-1455");
  const message = mocks.send.mock.calls[1][0];
  expect(mocks.verify).toHaveBeenCalledTimes(1);
  expect(message.to).toBe(email);
  expect(message.text).toContain("No charge or admission");
  expect(message.html).toContain("/guest?order=FF-4000-0000-1455");
  expect(message.text).not.toContain(tier);
  await expect(leave()).rejects.toThrow("/guest");
  expect(await guestHistory()).toBeNull();
});
it("blocks unverified votes and reports mail failure separately from the saved vote", async () => {
  const ballot = {
    p_round: event,
    p_contestant: tier,
    p_revision: 1,
    p_reference: null,
    p_method: null,
  };
  expect(await guestVote(ballot)).toMatch(/verify/);
  expect(mocks.rpc).not.toHaveBeenCalled();
  await verify();
  mocks.rpc.mockResolvedValueOnce({ data: event }).mockResolvedValueOnce({
    data: { email, title: "Final", status: "counted" },
  });
  mocks.send.mockResolvedValueOnce({ error: { message: "offline" } });
  expect(await guestVote(ballot)).toMatch(/Vote saved/);
  expect(mocks.send.mock.calls[1][0].subject).toBe("Your vote was counted");
  mocks.claims.mockResolvedValue({ sub: "member" });
  expect(await guestVote(ballot)).toMatch(/verify/);
});
it("never opens a guest session for a rejected code or failed delivery", async () => {
  mocks.rpc.mockResolvedValueOnce({ data: null });
  expect(
    (await access(empty, form({ id: event, code: "12345678" }))).error,
  ).toMatch(/Invalid/);
  mocks.send.mockResolvedValueOnce({ error: { message: "offline" } });
  expect((await access(empty, form({ email }))).error).toMatch(/Unable/);
  expect(mocks.jar.size).toBe(0);
});
it("limits ticket resends to the verified guest's own receipts", async () => {
  await verify();
  const history = {
    email,
    tickets: [],
    votes: [],
    samples: [
      {
        id: tier,
        holder: "Guest",
        title: "QA",
        tier: "VIP",
        price: 50,
        starts: "2026-12-14",
        ends: null,
        issued: "2026-12-14",
        venue: null,
      },
    ],
  };
  mocks.rpc
    .mockResolvedValueOnce({ data: history })
    .mockResolvedValueOnce({ data: history })
    .mockResolvedValueOnce({ data: { email, title: "QA", status: "demo" } });
  expect(await resendTicket("", form({ id: event }))).toMatch(/unavailable/);
  expect(mocks.send).toHaveBeenCalledTimes(1);
  expect(
    await resendTicket("", form({ id: tier, email: "fake@example.org" })),
  ).toMatch(/inbox/);
  expect(mocks.send.mock.calls[1][0].to).toBe(email);
});

it("keeps the selected tier when a guest changes email", async () => {
  await expect(leave(form({ event: "grand-final", tier }))).rejects.toThrow(
    "/guest?event=grand-final&tier=" + tier,
  );
  await expect(leave(form({ event: "//example.com", tier }))).rejects.toThrow(
    /^\/guest$/,
  );
});

it("blocks an unavailable manual option before creating an order", async () => {
  await verify();
  const result = await book(
    "",
    form({
      event,
      tier,
      holder: "Alex",
      price: "50",
      method: "Cash",
      reference: "ref123",
      demo: "false",
    }),
  );
  expect(result).toMatch(/unavailable/);
  expect(
    mocks.rpc.mock.calls.some(([name]) => name === "guest_group_ticket"),
  ).toBe(false);
});

it("opens browser access without email and only sends a digest to the database", async () => {
  expect(await startBrowser("", form({ challenge: "ok", email }))).toBe("");
  const value = mocks.jar.get("ff-guest-access")!;
  expect(value).toMatch(/^[0-9a-f]{64}$/);
  expect(mocks.rpc).toHaveBeenCalledWith("guest_access", {
    p_action: "browser",
    p: { session: digest(value), bucket: expect.any(String) },
  });
  expect(mocks.send).not.toHaveBeenCalled();
  const guest = {
    email: "id@guest.invalid",
    tickets: [],
    votes: [],
    samples: [],
  };
  mocks.rpc.mockResolvedValueOnce({ data: guest });
  expect((await guestHistory())?.email).toBeNull();
  mocks.rpc
    .mockResolvedValueOnce({ data: tier })
    .mockResolvedValueOnce({
      data: { email: guest.email, title: "QA", status: "issued" },
    });
  await expect(
    book(
      "",
      form({
        event,
        tier,
        price: "0",
        quantity: "3",
        demo: "false",
        holder: "Alex",
      }),
    ),
  ).rejects.toThrow(/^\/guest\?order=FF-4000-0000-1455$/);
  expect(mocks.rpc).toHaveBeenCalledWith(
    "guest_group_ticket",
    expect.objectContaining({ p_quantity: 3, p_price: 0 }),
  );
  expect(mocks.send).not.toHaveBeenCalled();
});
it("rejects unverified browser access and invalid group sizes", async () => {
  mocks.verify.mockResolvedValue(false);
  expect(await startBrowser("", form({}))).toMatch(/security/);
  expect(mocks.jar.size).toBe(0);
  mocks.jar.set("ff-guest-access", "browser");
  for (const quantity of ["0", "-1", "2.5", "21"])
    expect(
      await book(
        "",
        form({
          event,
          tier,
          price: "0",
          quantity,
          demo: "false",
          holder: "Alex",
        }),
      ),
    ).toMatch(/Check/);
  expect(mocks.rpc).not.toHaveBeenCalled();
});
