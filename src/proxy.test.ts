import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CONSOLE_AUTH_COOKIE } from "@/lib/console-supabase/remember";
import { proxy } from "./proxy";

const mock = vi.hoisted(() => ({ session: vi.fn(), access: vi.fn() }));
vi.mock("@supabase/ssr", async (original) => ({
  ...(await original<typeof import("@supabase/ssr")>()),
  createServerClient: (
    _url: string,
    _key: string,
    options: { cookieOptions?: { name: string } },
  ) => ({
    auth: {
      getClaims: () => ({
        data: { claims: mock.session(options.cookieOptions?.name) },
      }),
    },
    rpc: (name: string) => ({ data: mock.access(name) }),
  }),
}));

function request(path: string, host = "localhost:3000") {
  return new NextRequest(`http://${host}${path}`, { headers: { host } });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost:54321");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test");
  vi.stubEnv("NEXT_PUBLIC_ADMIN_HOST", "console.futureflipmultimedia.com");
  vi.stubEnv("VERCEL_ENV", undefined);
});
afterEach(() => vi.unstubAllEnvs());

it("keeps the console session out of member routes even on a shared preview origin", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  mock.session.mockImplementation((cookie) =>
    cookie === CONSOLE_AUTH_COOKIE ? { sub: "staff" } : null,
  );
  mock.access.mockImplementation((name) =>
    name === "staff_role" ? "owner" : false,
  );

  expect((await proxy(request("/console/members"))).status).toBe(200);
  expect(
    (await proxy(request("/dashboard"))).headers.get("location"),
  ).toContain("/login?");
});

it("denies the dashboard to a legacy staff session in the member cookie", async () => {
  mock.session.mockReturnValue({ sub: "staff" });
  mock.access.mockImplementation((name) =>
    name === "staff_role" ? "owner" : false,
  );

  const response = await proxy(request("/dashboard"));
  expect(response.headers.get("location")).toContain("error=member_access");
});

it("keeps the member session out of the staff console", async () => {
  mock.session.mockImplementation((cookie) =>
    cookie ? null : { sub: "member" },
  );
  mock.access.mockImplementation((name) => name === "is_active_member");

  expect((await proxy(request("/dashboard"))).status).toBe(200);
  expect((await proxy(request("/console"))).headers.get("location")).toContain(
    "/console/login?",
  );
});

it("keeps member administration and audit history owner-only", async () => {
  mock.session.mockReturnValue({ sub: "editor" });
  mock.access.mockReturnValue("editor");
  expect((await proxy(request("/console"))).status).toBe(200);
  expect((await proxy(request("/console/members"))).status).toBe(403);
  expect((await proxy(request("/console/audit"))).status).toBe(403);
});

it("routes console sign-in to the console host and rejects public sign-out on that host", async () => {
  const consoleSignIn = await proxy(
    request("/console/login", "www.futureflipmultimedia.com"),
  );
  expect(consoleSignIn.headers.get("location")).toBe(
    "https://console.futureflipmultimedia.com/console/login",
  );
  const signOut = await proxy(
    request("/auth/sign-out", "console.futureflipmultimedia.com"),
  );
  expect(new URL(signOut.headers.get("location")!).pathname).toBe(
    "/console/login",
  );
});

function mobileRequest(path: string, host = "www.futureflipmultimedia.com") {
  return new NextRequest("https://" + host + path, {
    headers: { host, "user-agent": "Mozilla/5.0 (iPhone) Mobile Safari" },
  });
}

it("keeps the signed-in mobile dashboard inside the installed www app", async () => {
  mock.session.mockReturnValue({ sub: "member" });
  mock.access.mockReturnValue(true);
  expect((await proxy(mobileRequest("/dashboard/profile"))).status).toBe(200);
  expect(
    (await proxy(mobileRequest("/", "account.futureflipmultimedia.com")))
      .status,
  ).toBe(200);
  expect(
    (
      await proxy(request("/dashboard", "www.futureflipmultimedia.com"))
    ).headers.get("location"),
  ).toBe("https://account.futureflipmultimedia.com/dashboard");
});
it("keeps mobile login and recovery on the same origin while protecting staff and member routes", async () => {
  for (const path of [
    "/login",
    "/signup",
    "/auth/callback",
    "/forgot-password",
    "/auth/update-password",
  ]) {
    expect((await proxy(mobileRequest(path))).status).toBe(200);
  }
  const login = await proxy(mobileRequest("/dashboard/tickets"));
  expect(login.headers.get("location")).toBe(
    "https://www.futureflipmultimedia.com/login?next=%2Fdashboard%2Ftickets",
  );
  mock.session.mockReturnValue({ sub: "staff" });
  mock.access.mockReturnValue(false);
  expect(
    (await proxy(mobileRequest("/dashboard"))).headers.get("location"),
  ).toContain("member_access");
  expect(
    (await proxy(mobileRequest("/console/login"))).headers.get("location"),
  ).toBe("https://console.futureflipmultimedia.com/console/login");
});
