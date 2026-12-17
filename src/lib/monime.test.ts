import { createHmac } from "node:crypto";
import { it, expect, vi, afterEach } from "vitest";
import {
  checkoutResult,
  credentials,
  requestSession,
  testGateway,
  validSignature,
} from "./monime";
const reference = "40000000-0000-4000-8000-000000001800";
const keys = {
  mode: "sandbox" as const,
  space: "spc-test",
  token: "mon_test_example",
  secret: "test-only",
};
const completed = {
  success: true,
  result: {
    id: "cos-test",
    reference,
    status: "completed",
    lineItems: {
      data: [{ quantity: 1, price: { currency: "SLE", value: 1225 } }],
    },
  },
};
afterEach(() => vi.unstubAllGlobals());
it("rejects environment mixups", () => {
  expect(credentials.safeParse(keys).success).toBe(true);
  expect(credentials.safeParse({ ...keys, mode: "live" }).success).toBe(false);
  expect(credentials.safeParse({ ...keys, token: "mon_example" }).success).toBe(
    false,
  );
});
it("checks the timestamp and original body bytes", () => {
  const t = 1800000000,
    raw = Buffer.from('{"amount":1225}');
  const signature =
    "t=" +
    t +
    ",v1=" +
    createHmac("sha256", keys.secret)
      .update(t + "_")
      .update(raw)
      .digest("base64");
  expect(validSignature(raw, signature, keys.secret, t * 1000)).toBe(true);
  expect(
    validSignature(Buffer.from("{}"), signature, keys.secret, t * 1000),
  ).toBe(false);
  expect(validSignature(raw, signature, keys.secret, t * 1000 + 301000)).toBe(
    false,
  );
  expect(validSignature(raw, signature, "wrong", t * 1000)).toBe(false);
});
it("binds the payment to one SLE ticket, session and reference", () => {
  expect(
    checkoutResult(completed, { id: "cos-test", minor: 1225, reference })
      .status,
  ).toBe("completed");
  for (const expected of [
    { minor: 12 },
    { id: "cos-other" },
    { reference: "other" },
  ])
    expect(() => checkoutResult(completed, expected)).toThrow();
  for (const item of [
    { quantity: 2, price: { currency: "SLE", value: 1225 } },
    { quantity: 1, price: { currency: "USD", value: 1225 } },
  ]) {
    expect(() =>
      checkoutResult(
        {
          success: true,
          result: { ...completed.result, lineItems: { data: [item] } },
        },
        {},
      ),
    ).toThrow();
  }
});
it.each(["scs-test", "cos-test", "sps-test"])(
  "opens and verifies a hosted session with ID %s",
  async (id) => {
    const mock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          result: {
            id,
            status: "pending",
            redirectUrl: "https://checkout.monime.io/" + id,
          },
        }),
      )
      .mockResolvedValueOnce(
        Response.json({ ...completed, result: { ...completed.result, id } }),
      );
    vi.stubGlobal("fetch", mock);
    const pending = await requestSession(keys, {
      pass: reference,
      minor: 1225,
      name: "VIP",
      returnUrl: "https://example.org/return",
    });
    expect(pending.status).toBe("pending");
    const [url, opts] = mock.mock.calls[0];
    expect(url).toBe("https://api.monime.io/v1/checkout-sessions");
    expect(opts.headers["Idempotency-Key"]).toBe(reference);
    expect(JSON.parse(opts.body)).not.toHaveProperty("paymentOptions");
    expect(JSON.parse(opts.body).lineItems[0].price).toEqual({
      currency: "SLE",
      value: 1225,
    });
    expect((await requestSession(keys, { id: pending.id })).status).toBe(
      "completed",
    );
    expect(mock.mock.calls[1][1].method).toBe("GET");
  },
);

it("tests read access without creating an order or exposing provider details", async () => {
  const mock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: true, result: [] }))
    .mockResolvedValueOnce(new Response("secret", { status: 403 }))
    .mockRejectedValueOnce(Error("timeout"));
  vi.stubGlobal("fetch", mock);
  expect(await testGateway(keys)).toBe("connected");
  expect(mock.mock.calls[0][1].method).toBe("GET");
  expect(await testGateway(keys)).toBe("denied");
  expect(await testGateway(keys)).toBe("unavailable");
});
