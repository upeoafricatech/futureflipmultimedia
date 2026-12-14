import { beforeEach, expect, it, vi } from "vitest";
import { confirmSignup, signUpWithEmail } from "./email-actions";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  signUp: vi.fn(),
  verifyOtp: vi.fn(),
  resend: vi.fn(),
}));
const memberAccess = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth }),
}));
vi.mock("@/lib/env", () => ({
  accountOrigin: () => "https://account.example.org",
}));
vi.mock("@/lib/auth", async () => ({
  safeNextPath: (await import("@/lib/return-path")).safeMemberNextPath,
  hasMemberAccess: memberAccess,
}));
vi.mock("@/lib/turnstile", () => ({ protectionRequired: () => true }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(path);
  },
}));

const idle = { status: "idle", message: "" } as const;
const email = "member@example.org";
let form: FormData;
beforeEach(() => {
  vi.resetAllMocks();
  memberAccess.mockResolvedValue(true);
  form = new FormData();
  form.set("email", email);
  form.set("challenge", "fresh");
  form.set("intent", "confirm");
  form.set("code", "003456");
  form.set("next", "/dashboard/tickets");
});

it("clears the public session when a staff or suspended account signs in", async () => {
  const { signInWithEmail } = await import("./email-actions");
  form.set("password", "Test#9142875Z");
  auth.signInWithPassword.mockResolvedValue({ error: null });
  memberAccess.mockResolvedValue(false);

  expect(await signInWithEmail(idle, form)).toMatchObject({ status: "error" });
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
});

it("returns the address for code entry without returning a password", async () => {
  form.set("fullName", "Alex Smith");
  form.set("password", "Test#9142875Z");
  form.set("confirmPassword", "Test#9142875Z");
  auth.signUp.mockResolvedValue({ data: { session: null } });
  const result = await signUpWithEmail(idle, form);
  expect(result).toMatchObject({ status: "ok", email });
  expect(result).not.toHaveProperty("password");
  expect(auth.signUp.mock.calls[0][0].options.data.first_name).toBe("Alex");
});
it("preserves leading zeroes and redirects only with a session", async () => {
  auth.verifyOtp
    .mockResolvedValueOnce({ data: { session: null } })
    .mockResolvedValueOnce({ data: { session: {} } });
  expect((await confirmSignup(idle, form)).status).toBe("error");
  await expect(confirmSignup(idle, form)).rejects.toThrow("/dashboard/tickets");
  expect(auth.verifyOtp).toHaveBeenCalledWith({
    type: "email",
    email,
    token: "003456",
    options: { captchaToken: "fresh" },
  });
});
it("rejects malformed codes and missing challenges", async () => {
  form.set("code", "abcdef");
  expect((await confirmSignup(idle, form)).status).toBe("error");
  form.delete("challenge");
  form.set("intent", "resend");
  expect((await confirmSignup(idle, form)).status).toBe("error");
  expect(auth.verifyOtp).not.toHaveBeenCalled();
  expect(auth.resend).not.toHaveBeenCalled();
});
it("resends only a signup code with a local callback", async () => {
  form.delete("code");
  form.set("intent", "resend");
  form.set("next", "//example.org");
  auth.resend.mockResolvedValue({ error: null });
  expect((await confirmSignup(idle, form)).status).toBe("ok");
  expect(auth.resend).toHaveBeenCalledWith({
    type: "signup",
    email,
    options: {
      captchaToken: "fresh",
      emailRedirectTo:
        "https://account.example.org/auth/callback?next=%2Fdashboard",
    },
  });
});
