import { it, expect, vi } from "vitest";
import { createHmac } from "node:crypto";
import { POST } from "./route";
const log = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock("@/lib/verified-forms", () => ({ formsService: () => ({ rpc: log }) }));
const settle = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ticket-gateway", () => ({
  gateway: async () => ({ keys: { secret: "test-only" } }),
  reconcile: settle,
}));
it("refuses unsigned callbacks, rechecks signed notifications and requests retries while pending", async () => {
  const raw = JSON.stringify({
    event: { id: "wke-test", name: "checkout_session.completed" },
    object: { type: "checkout_session", id: "cos-test" },
  });
  const call = (signature: string) =>
    POST(
      new Request("https://example.org", {
        method: "POST",
        headers: { "monime-signature": signature },
        body: raw,
      }),
      { params: Promise.resolve({ mode: "sandbox" }) },
    );
  expect((await call("")).status).toBe(401);
  expect(settle).not.toHaveBeenCalled();
  expect(log).not.toHaveBeenCalled();
  const t = Math.floor(Date.now() / 1000);
  const sig =
    "t=" +
    t +
    ",v1=" +
    createHmac("sha256", "test-only")
      .update(t + "_" + raw)
      .digest("base64");
  settle.mockResolvedValueOnce("pending").mockResolvedValueOnce("issued");
  expect((await call(sig)).status).toBe(503);
  expect((await call(sig)).status).toBe(204);
  expect(log).toHaveBeenCalledWith("log_gateway_delivery", {
    p_mode: "sandbox",
    p_session: "cos-test",
    p_event: "wke-test",
    p_name: "checkout_session.completed",
    p_result: "issued",
  });
  settle.mockRejectedValueOnce(Error("private detail"));
  expect((await call(sig)).status).toBe(503);
  expect(log).toHaveBeenLastCalledWith(
    "log_gateway_delivery",
    expect.objectContaining({ p_result: "failed" }),
  );
  expect(JSON.stringify(log.mock.calls)).not.toContain("private detail");
  expect(settle).toHaveBeenCalledWith(
    { secret: "test-only" },
    "cos-test",
    "wke-test",
  );
});
