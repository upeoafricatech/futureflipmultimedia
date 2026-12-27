import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";

const signOut = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { signOut } }),
}));

const host = "account.futureflipmultimedia.com";
function submit(origin?: string, site?: string) {
  const headers = new Headers({ host });
  if (origin) headers.set("origin", origin);
  if (site) headers.set("sec-fetch-site", site);
  return POST(
    new NextRequest(`https://${host}/auth/sign-out`, {
      method: "POST",
      headers,
    }),
  );
}

beforeEach(() => vi.clearAllMocks());

it.each([
  ["null", "same-origin"],
  [undefined, "same-origin"],
  [`https://${host}`, undefined],
  [`https://${host}`, "same-origin"],
])("signs out this device for origin %s and site %s", async (origin, site) => {
  const response = await submit(origin, site);
  expect(signOut).toHaveBeenCalledWith({ scope: "local" });
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe("/login");
});

it.each([
  ["null", undefined],
  [undefined, undefined],
  ["null", "same-site"],
  ["null", "cross-site"],
  ["https://www.futureflipmultimedia.com", "same-site"],
  ["https://example.org", "same-origin"],
  [`http://${host}`, undefined],
  [`https://${host}`, "cross-site"],
])("rejects origin %s and site %s", async (origin, site) => {
  expect((await submit(origin, site)).status).toBe(403);
  expect(signOut).not.toHaveBeenCalled();
});
