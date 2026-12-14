import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "../auth/callback/route";
import { startGoogleSignIn } from "./actions";

const { auth, formVerified, googleConfigured, memberAccess } = vi.hoisted(
  () => ({
    auth: {
      signInWithOAuth: vi.fn(),
      exchangeCodeForSession: vi.fn(),
      signOut: vi.fn(),
    },
    formVerified: vi.fn(),
    googleConfigured: vi.fn(),
    memberAccess: vi.fn(),
  }),
);

vi.mock("@/lib/recovery", () => ({
  hasRecovery: async () => false,
  resetVerifier: async () => undefined,
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/env", () => ({
  accountOrigin: () => "https://account.example.org",
  getPublicEnv: () => ({
    NEXT_PUBLIC_SUPABASE_URL: "https://auth.example.org",
  }),
}));
vi.mock("@/lib/auth", async () => ({
  safeNextPath: (await import("@/lib/return-path")).safeMemberNextPath,
  isGoogleSignInConfigured: googleConfigured,
  hasMemberAccess: memberAccess,
}));
vi.mock("@/lib/turnstile", () => ({ formVerified }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(path);
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  googleConfigured.mockReturnValue(true);
  memberAccess.mockResolvedValue(true);
  formVerified.mockResolvedValue(true);
});

it("keeps Google OAuth unavailable until enabled", async () => {
  googleConfigured.mockReturnValue(false);
  await expect(startGoogleSignIn("signup", new FormData())).rejects.toThrow(
    "/signup?next=%2Fdashboard&method=google&error=unconfigured",
  );
  expect(formVerified).not.toHaveBeenCalled();
  expect(auth.signInWithOAuth).not.toHaveBeenCalled();
});

it.each(["signup", "login"])(
  "starts Google OAuth from %s with name and email scopes",
  async (entry) => {
    const authorize =
      "https://auth.example.org/auth/v1/authorize?provider=google";
    auth.signInWithOAuth.mockResolvedValue({
      data: { url: authorize },
      error: null,
    });
    const form = new FormData();
    form.set("next", "/dashboard/tickets");
    form.set("challenge", "token");

    await expect(startGoogleSignIn(entry, form)).rejects.toThrow(authorize);
    expect(formVerified).toHaveBeenCalledWith("token", "google");
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: `https://account.example.org/auth/callback?next=%2Fdashboard%2Ftickets&google=${entry}`,
        scopes: "openid email profile",
        skipBrowserRedirect: true,
      },
    });
  },
);

it("keeps a failed verification on signup", async () => {
  formVerified.mockResolvedValue(false);
  await expect(startGoogleSignIn("signup", new FormData())).rejects.toThrow(
    "/signup?next=%2Fdashboard&method=google&error=challenge",
  );
  expect(auth.signInWithOAuth).not.toHaveBeenCalled();
});

it.each([
  [
    "google=signup&error=access_denied",
    "/signup?next=%2Fdashboard&method=google&error=oauth#_",
  ],
  [
    "google=login&error=access_denied",
    "/login?next=%2Fdashboard&method=google&error=oauth#_",
  ],
  ["", "/login?next=%2Fdashboard&error=confirmation#_"],
])("preserves the appropriate callback retry page", async (query, expected) => {
  const response = await GET(
    new NextRequest(`https://account.example.org/auth/callback?${query}`),
  );
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(expected);
  expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
});

it("continues to the requested member page after exchanging the Google code", async () => {
  auth.exchangeCodeForSession.mockResolvedValue({ error: null });
  const response = await GET(
    new NextRequest(
      "https://account.example.org/auth/callback?google=signup&code=test-code&next=%2Fdashboard%2Ftickets",
    ),
  );
  expect(auth.exchangeCodeForSession).toHaveBeenCalledWith("test-code");
  expect(response.headers.get("location")).toBe("/dashboard/tickets#_");
});

it("does not keep a member session for an ineligible account", async () => {
  memberAccess.mockResolvedValue(false);
  auth.exchangeCodeForSession.mockResolvedValue({ error: null });
  const response = await GET(
    new NextRequest("https://account.example.org/auth/callback?code=test-code"),
  );
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  expect(response.headers.get("location")).toBe(
    "/login?next=%2Fdashboard&error=member_access#_",
  );
});
it("does not turn a normal callback into password recovery by changing next", async () => {
  const response = await GET(
    new NextRequest(
      "https://account.example.org/auth/callback?code=ordinary&next=/auth/update-password",
    ),
  );
  expect(response.headers.get("location")).toBe(
    "/forgot-password?error=expired#_",
  );
  expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
});
