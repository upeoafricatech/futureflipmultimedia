import { it, expect, vi, afterEach } from "vitest";
import { orangeConfig, orangeAmount } from "./orange";
import { openAttempt } from "./ticket-gateway";
import { paymentOptions } from "./offline";
import { POST } from "@/app/api/webhooks/orange/[id]/route";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("@/lib/notify", () => ({
  sendHtml: vi.fn(),
  escapeHtml: (s: string) => s,
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("keeps automatic and manual Orange distinct and requires explicit units", () => {
  expect(
    paymentOptions(
      { mode: "live", monime: true, orange: true },
      { "Orange Money": "Use the reference" },
    ),
  ).toEqual(["Orange Web", "Monime", "Orange Money"]);
  expect(orangeAmount(1234, "major")).toBe(12.34);
  expect(orangeAmount(1234, "minor")).toBe(1234);
  vi.stubEnv("ORANGE_LIVE_AMOUNT_UNIT", "");
  expect(orangeConfig("live")).toBeNull();
});
it("binds guest checkout, checks notifications at Orange and refuses a forged outcome", async () => {
  const id = "50000000-0000-4000-8000-000000001800";
  const payment_url = "https://pay.example.org/start";
  for (const [k, v] of Object.entries({
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SECRET_KEY: "mock-secret",
    MONIME_ACCOUNT_ORIGIN: "https://account.example.org",
    NEXT_PUBLIC_SITE_URL: "https://www.example.org",
    ORANGE_SANDBOX_CLIENT_ID: "client",
    ORANGE_SANDBOX_CLIENT_SECRET: "secret",
    ORANGE_SANDBOX_MERCHANT_KEY: "merchant",
    ORANGE_SANDBOX_CURRENCY: "SLE",
    ORANGE_SANDBOX_API_COUNTRY: "dev",
    ORANGE_SANDBOX_AMOUNT_UNIT: "major",
    ORANGE_SANDBOX_CHECKOUT_HOST: "pay.example.org",
  }))
    vi.stubEnv(k, v);
  let cipher: string | null = null,
    status = "PENDING",
    payments = 0,
    creates = 0;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/token"))
      return Response.json({ access_token: "access" });
    if (path.endsWith("billing_methods"))
      return Response.json({ enabled: true });
    const body = JSON.parse(String(init.body));
    if (path.endsWith("hosted_enabled"))
      return Response.json(body.p_mode === "sandbox");
    if (path.endsWith("orange_session")) {
      if (body.p_action === "bind") cipher = body.p_cipher;
      return Response.json({
        mode: "sandbox",
        minor: 1234,
        state: "pending",
        cipher,
        claimed: !cipher,
      });
    }
    if (path.endsWith("/webpayment")) {
      creates++;
      expect(body).toMatchObject({
        amount: 12.34,
        currency: "SLE",
        order_id: id,
        notif_url: "https://account.example.org/api/webhooks/orange/" + id,
        return_url: "https://www.example.org/guest?checkout=" + id,
      });
      return Response.json({
        payment_url,
        pay_token: "provider-only",
        notif_token: "notify-only",
      });
    }
    if (path.endsWith("transactionstatus")) {
      expect(body).toEqual({
        order_id: id,
        amount: 12.34,
        pay_token: "provider-only",
      });
      return Response.json({ status, amount: 12.34, order_id: id });
    }
    if (path.endsWith("resolve_hosted")) {
      expect(body.p_session).toBe("om-" + id);
      if (body.p_status === "completed") payments++;
      return Response.json({ state: body.p_status });
    }
    throw Error("Unexpected request");
  });
  const row = {
    id,
    mode: "sandbox",
    minor: 1234,
    kind: "ticket",
    provider: "Orange Web",
    source_id: id,
    destination: id,
    guest: true,
    title: "Example",
    state: "pending",
    session_id: null,
  } as const;
  expect(await openAttempt(row)).toBe(payment_url);
  expect(cipher).toBeTruthy();
  expect(cipher).not.toContain("provider-only");
  expect(await openAttempt({ ...row, session_id: "om-" + id })).toBe(
    payment_url,
  );
  expect(creates).toBe(1);
  const callback = (token: string) =>
    POST(
      new Request("https://account.example.org/api/webhooks/orange/" + id, {
        method: "POST",
        body: JSON.stringify({ notif_token: token, status: "SUCCESS" }),
      }),
      { params: Promise.resolve({ id }) },
    );
  expect((await callback("fake")).status).toBe(401);
  expect((await callback("notify-only")).status).toBe(503);
  expect(payments).toBe(0);
  status = "SUCCESS";
  expect((await callback("notify-only")).status).toBe(204);
  expect(payments).toBe(1);
});
