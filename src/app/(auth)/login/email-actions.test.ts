import { beforeEach, expect, it, vi } from "vitest";
import { confirmSignup, signUpWithEmail } from "./email-actions";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  signUp: vi.fn(),
  verifyOtp: vi.fn(),
  getClaims: vi.fn(),
  updateUser: vi.fn(),
  resend: vi.fn(),
}));
const recovery = vi.hoisted(() => ({
  hasRecovery: vi.fn(),
  grantRecovery: vi.fn(),
  clearRecovery: vi.fn(),
}));
vi.mock("@/lib/recovery", () => recovery);
const memberAccess = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/env", () => ({
  accountOrigin: () => "https://account.example.org",
}));
vi.mock("@/lib/auth", async () => ({
  safeNextPath: (await import("@/lib/return-path")).safeMemberNextPath,
  hasMemberAccess: memberAccess,
}));
vi.mock("@/lib/turnstile", () => ({
  protectionRequired: () => true,
  formVerified: async () => true,
}));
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
it.each([
  ["captcha_failed", "security check"],
  ["weak_password", "different password"],
  ["email_address_invalid", "Check your email"],
  ["over_email_send_rate_limit", "Please wait"],
  ["over_request_rate_limit", "Please wait"],
  ["email_address_not_authorized", "contact support"],
  ["email_provider_disabled", "contact support"],
  ["signup_disabled", "contact support"],
  ["user_already_exists", "Could not create"],
  ["unexpected_failure", "contact support"],
])("handles %s without exposing account details", async (code, hint) => {
  form.set("fullName", "Alex Smith");
  form.set("password", "Test#9142875Z");
  form.set("confirmPassword", "Test#9142875Z");
  auth.signUp.mockResolvedValue({ error: { code, message: email } });
  const result = await signUpWithEmail(idle, form);
  expect(result.status).toBe("error");
  expect(result.message).toContain(hint);
  expect(JSON.stringify(result)).not.toContain(email);
});

it("preserves leading zeroes and redirects only with a session", async () => {
  auth.verifyOtp
    .mockResolvedValueOnce({ data: { session: null } })
    .mockResolvedValueOnce({ data: { session: {} } });
  expect((await confirmSignup(idle, form)).status).toBe("error");
  await expect(confirmSignup(idle, form)).rejects.toThrow(
    "/auth/complete?event=verified&next=%2Fdashboard%2Ftickets",
  );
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
it("blocks ordinary sessions from using the password reset action", async () => {
  const { updatePassword } = await import("./email-actions");
  form.set("password", "Test#9142875Z");
  form.set("confirmPassword", "Test#9142875Z");
  auth.getClaims.mockResolvedValue({
    data: { claims: { session_id: "session" } },
  });
  expect((await updatePassword(idle, form)).status).toBe("error");
  expect(auth.updateUser).not.toHaveBeenCalled();
  recovery.hasRecovery.mockResolvedValue(true);
  auth.updateUser.mockResolvedValue({ error: null });
  await expect(updatePassword(idle, form)).rejects.toThrow(
    "/auth/complete?event=reset",
  );
  expect(recovery.clearRecovery).toHaveBeenCalledWith("session");
});
it("binds a verified recovery code to its new session", async () => {
  const { confirmRecovery } = await import("./email-actions");
  auth.verifyOtp.mockResolvedValue({ data: { session: {} } });
  auth.getClaims.mockResolvedValue({
    data: { claims: { session_id: "reset-id" } },
  });
  await expect(confirmRecovery(idle, form)).rejects.toThrow(
    "/auth/update-password",
  );
  expect(auth.verifyOtp).toHaveBeenCalledWith(
    expect.objectContaining({ type: "recovery", token: "003456" }),
  );
  expect(recovery.grantRecovery).toHaveBeenCalledWith("session", "reset-id");
});
