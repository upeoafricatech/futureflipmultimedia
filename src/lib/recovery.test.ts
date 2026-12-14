import { afterEach, expect, it, vi } from "vitest";
import {
  grantRecovery,
  hasRecovery,
  clearRecovery,
  resetVerifier,
} from "./recovery";
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (key: string) => ({ value: jar.get(key) }),
    set: (key: string, value: string) => jar.set(key, value),
    delete: (key: string) => jar.delete(key),
  }),
}));
vi.mock("./env", () => ({
  requireSupabasePublicEnv: () => ({ url: "https://project.supabase.co" }),
}));
afterEach(() => {
  jar.clear();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
it("binds reset permission to one session for ten minutes and supports clearing it", async () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "temporary-test-key");
  vi.useFakeTimers();
  await grantRecovery("session", "first");
  expect(await hasRecovery("session", "first")).toBe(true);
  expect(await hasRecovery("session", "second")).toBe(false);
  vi.advanceTimersByTime(600001);
  expect(await hasRecovery("session", "first")).toBe(false);
  await grantRecovery("session", "second");
  await clearRecovery("session");
  expect(await hasRecovery("session", "second")).toBe(false);
});
it("rejects replaced link verifiers, altered expiry and cross-purpose cookies", async () => {
  vi.stubEnv("SUPABASE_SECRET_KEY", "temporary-test-key");
  jar.set("sb-project-auth-token-code-verifier", "issued");
  await grantRecovery("link", "issued");
  expect(await hasRecovery("link", await resetVerifier())).toBe(true);
  expect(await hasRecovery("link", "substitute")).toBe(false);
  const cookie = jar.get("ff-reset-link")!;
  jar.set("ff-reset-session", cookie);
  expect(await hasRecovery("session", "issued")).toBe(false);
  jar.set("ff-reset-link", "9" + cookie);
  expect(await hasRecovery("link", "issued")).toBe(false);
});
