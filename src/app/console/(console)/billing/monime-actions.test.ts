import { afterEach, expect, it, vi } from "vitest";
import { revealMonime, saveMonime } from "./monime-actions";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("@/lib/notify", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
const staff = vi.hoisted(() => vi.fn());
vi.mock("@/lib/cms", () => ({ getStaff: staff }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("keeps environment keys private and permits only owners to save, rotate and reveal encrypted Billing keys", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
  vi.stubEnv("MONIME_SPACE_ID", "spc-env");
  vi.stubEnv("MONIME_ACCESS_TOKEN", "mon_test_environment");
  vi.stubEnv("MONIME_WEBHOOK_SECRET", "environment");
  let stored = "";
  let held = false;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/billing_methods"))
      return Response.json({ enabled: false });
    if (path.endsWith("/billing_secrets")) {
      if (init.method === "POST") {
        stored = JSON.parse(String(init.body)).ciphertext;
        return Response.json({ ciphertext: stored });
      }
      return Response.json(stored ? [{ ciphertext: stored }] : []);
    }
    if (path.endsWith("/event_passes"))
      return new Response(null, { headers: { "content-range": "*/0" } });
    if (path.endsWith("/hosted_pending")) return Response.json(held);
    throw Error("Unexpected request");
  });
  const values = {
    mode: "sandbox",
    enabled: false,
    space: "spc-test",
    secret: "signed-example",
    token: "mon_test_example",
  };
  const field = { mode: "sandbox", key: "token" };
  staff.mockResolvedValue({ role: "owner" });
  expect(await revealMonime(field)).toBeNull();
  expect(await saveMonime({ ...values, space: "" })).toMatch(/Space ID/);
  expect(await saveMonime(values)).toBeNull();
  expect(stored).not.toContain(values.token);
  expect(await revealMonime(field)).toBe(values.token);
  const change = { ...values, token: "mon_test_new", space: "", secret: "" };
  held = true;
  expect(await saveMonime(change)).toMatch(/pending/);
  held = false;
  expect(await saveMonime(change)).toBeNull();
  expect(await revealMonime(field)).toBe(change.token);
  expect(await revealMonime({ ...field, key: "secret" })).toBe(values.secret);
  staff.mockResolvedValue({ role: "editor" });
  expect(await revealMonime(field)).toBeNull();
  expect(await saveMonime(values)).toMatch(/owner/);
});
