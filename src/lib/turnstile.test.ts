import { it, expect, vi, afterEach } from "vitest";
import { formVerified, verifyTurnstile } from "./turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("requires both Cloudflare success and the intended form and hostname", async () => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "unit-test");
  vi.stubEnv(
    "TURNSTILE_HOSTNAMES",
    "account.futureflipmultimedia.com,www.futureflipmultimedia.com",
  );
  const valid = {
    success: true,
    hostname: "account.futureflipmultimedia.com",
    action: "ticket",
  };
  const mock = vi.fn();
  vi.stubGlobal("fetch", mock);
  for (const result of [
    valid,
    { ...valid, success: false },
    { ...valid, action: "vote" },
    { ...valid, hostname: "untrusted.example" },
  ]) {
    mock.mockResolvedValueOnce(Response.json(result));
    expect(await formVerified("test", "ticket")).toBe(result === valid);
  }
  expect(await formVerified("", "ticket")).toBe(false);
  expect(await verifyTurnstile("a".repeat(2049), "", "ticket")).toBe(false);
  expect(mock).toHaveBeenCalledTimes(4);
});
it("accepts only the current deployment hostname in Preview", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", "current.vercel.app");
  vi.stubEnv("TURNSTILE_HOSTNAMES", "previous.vercel.app");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "test");
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const hostname of ["current.vercel.app", "previous.vercel.app"]) {
    fetchMock.mockResolvedValueOnce(
      Response.json({ success: true, hostname, action: "contact" }),
    );
    expect(await formVerified("test", "contact")).toBe(
      hostname === "current.vercel.app",
    );
  }
  vi.stubEnv("VERCEL_URL", "");
  expect(await formVerified("test", "contact")).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
it("fails closed if the provider is unavailable", async () => {
  vi.stubEnv("TURNSTILE_SECRET_KEY", "unit-test");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
  expect(await formVerified("test", "contact")).toBe(false);
});
