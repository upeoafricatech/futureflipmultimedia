import { generateVAPIDKeys } from "web-push";
import { randomUUID } from "node:crypto";
import { expect, vi, test, afterEach } from "vitest";
import { POST } from "./route";
const { rpc, mail } = vi.hoisted(() => ({ rpc: vi.fn(), mail: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ rpc }) }));
vi.mock("@/lib/notify", () => ({ sendHtml: mail }));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
test("worker rejects unauthorised callers before querying recipients", async () => {
  vi.stubEnv("REMINDER_SECRET", randomUUID());
  expect(
    (await POST(new Request("https://example.test/api/reminders"))).status,
  ).toBe(401);
  expect(rpc).not.toHaveBeenCalled();
});
test("signs empty push requests, retires expired endpoints and sends idempotent email", async () => {
  const token = randomUUID();
  const key = generateVAPIDKeys();
  vi.stubEnv("REMINDER_SECRET", token);
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("VAPID_PRIVATE_KEY", key.privateKey);
  vi.stubEnv("VAPID_PUBLIC_KEY", key.publicKey);
  const base = {
    starts: new Date(Date.now() + 3600000).toISOString(),
    kind: "class",
  };
  const email = {
    ...base,
    email: true,
    id: randomUUID(),
    destination: "test@example.org",
  };
  const push = {
    ...base,
    email: false,
    id: randomUUID(),
    destination: "https://fcm.googleapis.com/test",
  };
  rpc.mockResolvedValueOnce({ data: [email, push] }).mockResolvedValue({});
  mail.mockResolvedValue({ error: null });
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 410 }));
  vi.stubGlobal("fetch", send);
  const res = await POST(
    new Request("https://example.test/api/reminders", {
      method: "POST",
      headers: { authorization: "Bearer " + token },
    }),
  );
  expect(res.status).toBe(200);
  expect(send.mock.calls[0][1].headers.Authorization).toMatch(/^vapid t=/);
  expect(send.mock.calls[0][1].body).toBeUndefined();
  expect(mail).toHaveBeenCalledWith(
    expect.objectContaining({ idempotencyKey: email.id }),
  );
  expect(rpc).toHaveBeenCalledWith("finish_reminder", {
    p_id: push.id,
    p_gone: true,
  });
});
