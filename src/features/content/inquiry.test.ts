import { beforeEach, expect, it, vi } from "vitest";
import { submitEnquiry, subscribeToUpdates } from "./actions";

const { save, send } = vi.hoisted(() => ({ save: vi.fn(), send: vi.fn() }));
vi.mock("@/lib/verified-forms", () => ({ submitPublic: save }));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/turnstile", () => ({
  protectionRequired: () => true,
  verifyTurnstile: async () => true,
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "test-only");
  save.mockReset().mockResolvedValue({ error: null });
  send.mockReset().mockResolvedValue({ data: { id: "test" } });
});

function submit(contact: string) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    contact,
    name: "Test sender",
    topic: "Partnership",
    detail: "Demo",
    message: "Please contact <example> about the event.",
  }))
    form.set(key, value);
  return submitEnquiry({ status: "idle", message: "", fieldErrors: {} }, form);
}

it("sends saved enquiries to the fixed inbox with a safe reply address", async () => {
  expect((await submit("visitor@example.org")).status).toBe("accepted");
  expect(save).toHaveBeenCalledBefore(send);
  expect(send).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      from: "FutureFlip Multimedia <no-reply@futureflipmultimedia.com>",
      to: "info@futureflipmultimedia.com",
      replyTo: "visitor@example.org",
      html: expect.stringContaining("&lt;example&gt;"),
    }),
  );
});
it("keeps phone contacts out of email headers", async () => {
  await submit("+23279045109");
  expect(send.mock.calls[0][0].replyTo).toBeUndefined();
  expect(send.mock.calls[0][0].text).toContain("+23279045109");
});
it("does not email failed saves or newsletter signups", async () => {
  save.mockResolvedValueOnce({ error: true });
  expect((await submit("visitor@example.org")).status).toBe("error");
  await subscribeToUpdates({ email: "visitor@example.org", token: "test" });
  expect(send).not.toHaveBeenCalled();
});
it("preserves the saved enquiry if Resend fails", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    send.mockRejectedValueOnce(new Error("offline"));
    expect((await submit("visitor@example.org")).status).toBe("accepted");
    expect(log).toHaveBeenCalledWith("Saved enquiry notification failed");
  } finally {
    log.mockRestore();
  }
});
