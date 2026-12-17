import { afterEach, expect, it, vi } from "vitest";
import { checkoutMode, accountOrigin } from "./ticket-gateway";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("@/lib/notify", () => ({}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("uses the permitted Billing switch even with an outdated mode default and checks guest return URLs", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
  vi.stubEnv("MONIME_MODE", "sandbox");
  vi.stubEnv("MONIME_SPACE_ID", "spc-example");
  vi.stubEnv("MONIME_ACCESS_TOKEN", "mon_example");
  vi.stubEnv("MONIME_WEBHOOK_SECRET", "test-only");
  vi.stubEnv("MONIME_ACCOUNT_ORIGIN", "");
  vi.stubEnv("NEXT_PUBLIC_ACCOUNT_HOST", "account.example.org");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.org");
  let enabled = true;
  let mode = "live";
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const target = new URL(url);
    if (target.host !== "example.invalid") throw Error("Unexpected request");
    if (target.pathname.endsWith("/hosted_enabled"))
      return Response.json(JSON.parse(String(init.body)).p_mode === mode);
    if (target.pathname.endsWith("/billing_methods"))
      return Response.json({
        enabled:
          enabled && target.searchParams.get("id") === "eq.monime_" + mode,
      });
    if (target.pathname.endsWith("/billing_secrets")) return Response.json([]);
    throw Error("Unexpected request");
  });
  expect(accountOrigin()).toBe("https://account.example.org");
  expect(await checkoutMode()).toBe("live");
  expect(await checkoutMode(true)).toBe("live");
  enabled = false;
  expect(await checkoutMode()).toBeNull();
  enabled = true;
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  expect(await checkoutMode(true)).toBeNull();
  expect(await checkoutMode()).toBe("live");
  mode = "sandbox";
  expect(await checkoutMode()).toBeNull();
  vi.stubEnv("MONIME_ACCESS_TOKEN", "mon_test_example");
  expect(await checkoutMode()).toBe("sandbox");
  vi.stubEnv("MONIME_ACCOUNT_ORIGIN", "http://unsafe.invalid");
  expect(await checkoutMode()).toBeNull();
});
