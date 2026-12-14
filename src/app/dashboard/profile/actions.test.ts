import { beforeEach, expect, it, vi } from "vitest";
import {
  changePassword,
  revokeSession,
  changeEmail,
  changeUpdates,
  requestClosure,
  saveInterests,
  saveProfile,
  signOutOthers,
} from "./actions";
import { memberAvatar } from "@/lib/member-avatar";

const mock = vi.hoisted(() => ({
  verify: vi.fn(),
  logout: vi.fn(),
  rpc: vi.fn(),
  user: vi.fn(),
  client: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  result: vi.fn(),
  auth: { updateUser: vi.fn(), signOut: vi.fn() },
  verified: vi.fn(),
  email: vi.fn(),
  contact: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireUser: mock.user }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mock.client }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { signInWithPassword: mock.verify, signOut: mock.logout },
  }),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/env", () => ({
  requireSupabasePublicEnv: () => ({ url: "local", publishableKey: "key" }),
  accountOrigin: () => "http://localhost:3000",
}));
vi.mock("@/lib/turnstile", () => ({
  formVerified: mock.verified,
  protectionRequired: () => false,
}));
vi.mock("@/lib/verified-forms", () => ({ memberForm: mock.email }));
vi.mock("@/features/content/actions", () => ({ submitEnquiry: mock.contact }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
const idle = { ok: false, message: "" };
function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.append(key, value);
  return data;
}
const fields = {
  full_name: "Alex  Member",
  phone: "+232 79 04 51 09",
  district: "",
};
beforeEach(() => {
  vi.resetAllMocks();
  mock.user.mockResolvedValue({ sub: "current", email: "member@example.org" });
  mock.result.mockResolvedValue({ data: { id: "current" }, error: null });
  mock.eq.mockReturnValue({ select: () => ({ maybeSingle: mock.result }) });
  mock.update.mockReturnValue({ eq: mock.eq });
  mock.client.mockResolvedValue({
    from: () => ({ update: mock.update }),
    auth: mock.auth,
    rpc: mock.rpc,
  });
  mock.auth.updateUser.mockResolvedValue({ error: null });
  mock.auth.signOut.mockResolvedValue({ error: null });
  mock.verified.mockResolvedValue(true);
  mock.email.mockResolvedValue({ error: null });
  mock.contact.mockResolvedValue({ status: "accepted" });
});
it("checks access before any account action", async () => {
  mock.user.mockRejectedValue(Error("member required"));
  for (const action of [
    saveProfile,
    revokeSession,
    changePassword,
    saveInterests,
    changeEmail,
    changeUpdates,
    requestClosure,
    signOutOthers,
  ]) {
    await expect(action(idle, form({}))).rejects.toThrow("member required");
  }
  expect(mock.client).not.toHaveBeenCalled();
  expect(mock.contact).not.toHaveBeenCalled();
});
it("updates only editable fields on the signed-in member and leaves the photo intact", async () => {
  const result = await saveProfile(
    idle,
    form({
      ...fields,
      id: "other",
      role: "owner",
      suspended_at: "",
      avatar_url: "other",
    }),
  );
  expect(result.ok).toBe(true);
  expect(mock.eq).toHaveBeenCalledWith("id", "current");
  expect(mock.update).toHaveBeenCalledWith({
    full_name: "Alex Member",
    phone: fields.phone,
    district: null,
  });
});
it("allows photo removal and reports denied writes", async () => {
  mock.result.mockResolvedValue({ data: null, error: null });
  expect((await saveProfile(idle, form({ ...fields, photo: "" }))).ok).toBe(
    false,
  );
  expect(mock.update).toHaveBeenCalledWith(
    expect.objectContaining({ avatar_url: null }),
  );
});
it("rejects malformed, oversized and remote photos and invalid details", async () => {
  const invalid: Record<string, string>[] = [
    { photo: "https://example.org/a.jpg" },
    { photo: "data:image/jpeg;base64,AAAA" },
    { phone: "nope" },
    { full_name: " " },
  ];
  for (const bad of invalid)
    expect((await saveProfile(idle, form({ ...fields, ...bad }))).ok).toBe(
      false,
    );
  expect(
    memberAvatar("data:image/jpeg;base64," + "a".repeat(90001)),
  ).toBeNull();
  expect(mock.client).not.toHaveBeenCalled();
});
it("accepts a square JPEG header with a browser colour profile and rejects other dimensions", () => {
  const bytes = Buffer.concat([
    Buffer.from("ffd8ffe20010", "hex"),
    Buffer.from("ICC_PROFILE\0\x01\x01"),
    Buffer.from(
      "ffc00011080100010003012200021101031101ffda000c03010002110311003f0000ffd9",
      "hex",
    ),
  ]);
  const url = () => "data:image/jpeg;base64," + bytes.toString("base64");
  expect(memberAvatar(url())).toBe(url());
  bytes.writeUInt16BE(512, 25);
  expect(memberAvatar(url())).toBeNull();
});
it("only saves approved interests", async () => {
  expect((await saveInterests(idle, form({ interest: "owner" }))).ok).toBe(
    false,
  );
  await saveInterests(idle, form({ interest: "Dance Plus", role: "owner" }));
  expect(mock.auth.updateUser).toHaveBeenCalledWith({
    data: { member_interests: ["Dance Plus"] },
  });
});
it("requires verification for email changes only", async () => {
  mock.verified.mockResolvedValue(false);
  await changeEmail(idle, form({ email: "next@example.org" }));
  await changeUpdates(idle, form({ updates: "on" }));
  expect(mock.auth.updateUser).not.toHaveBeenCalled();
  expect(mock.email).toHaveBeenCalledWith("current", "my_email_updates", {
    p_enabled: true,
  });
});
it("sends confirmation through the account callback and restricts subscription changes to the member", async () => {
  await changeEmail(idle, form({ email: "next@example.org" }));
  expect(mock.auth.updateUser).toHaveBeenCalledWith(
    { email: "next@example.org" },
    {
      emailRedirectTo:
        "http://localhost:3000/auth/callback?next=/dashboard/profile",
    },
  );
  await changeUpdates(idle, form({ updates: "off", id: "other" }));
  expect(mock.email).toHaveBeenCalledWith("current", "my_email_updates", {
    p_enabled: false,
  });
  await signOutOthers();
  expect(mock.auth.signOut).toHaveBeenCalledWith({ scope: "others" });
});
it("requires explicit confirmation and uses the signed-in email for closure requests", async () => {
  await requestClosure(idle, form({ confirmation: "no" }));
  expect(mock.contact).not.toHaveBeenCalled();
  await requestClosure(
    idle,
    form({ confirmation: "DELETE", contact: "other@example.org" }),
  );
  expect(mock.contact.mock.calls[0][1].get("contact")).toBe(
    "member@example.org",
  );
});
it("requires the current password and the same user before updating", async () => {
  const data = form({
    current: "old",
    password: "New#9142875Z",
    confirmPassword: "New#9142875Z",
  });
  mock.verify
    .mockResolvedValueOnce({ error: true })
    .mockResolvedValueOnce({ data: { session: {}, user: { id: "other" } } })
    .mockResolvedValueOnce({ data: { session: {}, user: { id: "current" } } });
  mock.logout.mockResolvedValue({ error: null });
  await changePassword(idle, data);
  await changePassword(idle, data);
  expect(mock.auth.updateUser).not.toHaveBeenCalled();
  expect((await changePassword(idle, data)).ok).toBe(true);
  expect(mock.auth.updateUser).toHaveBeenCalledWith({
    password: "New#9142875Z",
    current_password: "old",
  });
});
it("rejects the current session and revokes an individual remote session", async () => {
  const id = "bf140000-0000-4000-8000-000000000022";
  mock.user.mockResolvedValueOnce({ session_id: id });
  await revokeSession(idle, form({ session: id }));
  expect(mock.rpc).not.toHaveBeenCalled();
  mock.rpc.mockResolvedValue({ data: true });
  expect((await revokeSession(idle, form({ session: id }))).ok).toBe(true);
  expect(mock.rpc).toHaveBeenCalledWith("revoke_member_session", {
    p_session: id,
  });
});
