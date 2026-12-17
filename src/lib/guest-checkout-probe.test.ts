import { it, expect, vi, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Payment } from "@/app/dashboard/tickets/payment";
import { ticketCheckoutMethods } from "./tickets";
import { checkoutMode, openAttempt } from "./ticket-gateway";
import { POST } from "@/app/api/webhooks/monime/[mode]/route";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/console-supabase/server", () => ({}));
vi.mock("@/lib/verified-forms", () => ({
  formsService: () => ({ rpc: async () => ({ error: null }) }),
}));
vi.mock("@/app/dashboard/tickets/refresh", () => ({}));
const send = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notify", () => ({
  sendHtml: send,
  escapeHtml: (s: string) => s,
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("shows actual checkout controls and resolves verified guest callback with no account cookie", async () => {
  const reference = "40000000-0000-4000-8000-000000001800";
  const secret = "mock-signing-only";
  for (const [key, value] of Object.entries({
    MONIME_SPACE_ID: "spc-test",
    MONIME_ACCESS_TOKEN: "mon_example",
    MONIME_WEBHOOK_SECRET: secret,
    MONIME_ACCOUNT_ORIGIN: "https://account.example.org",
    NEXT_PUBLIC_SITE_URL: "https://www.example.org",
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SECRET_KEY: "mock",
  }))
    vi.stubEnv(key, value);
  let paid = false;
  const redirectUrl = "https://checkout.monime.io/scs-test";
  const returns: string[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/hosted_enabled")) return Response.json(true);
    if (path.endsWith("/billing_methods"))
      return Response.json({ enabled: true });
    if (path.endsWith("/billing_secrets")) return Response.json([]);
    if (path.endsWith("/checkout-sessions")) {
      expect(init.method).toBe("POST");
      returns.push(JSON.parse(String(init.body)).successUrl);
      return Response.json({
        success: true,
        result: { id: "scs-test", reference, status: "pending", redirectUrl },
      });
    }
    if (path.endsWith("/scs-test"))
      return Response.json({
        success: true,
        result: {
          id: "scs-test",
          reference,
          status: "completed",
          lineItems: {
            data: [{ quantity: 1, price: { currency: "SLE", value: 1250 } }],
          },
        },
      });
    if (path.endsWith("/resolve_hosted")) {
      const args = JSON.parse(String(init.body));
      if (args.p_status === "pending" && args.p_session === "scs-test")
        return Response.json({ state: "pending" });
      expect(args).toMatchObject({
        p_id: reference,
        p_mode: "live",
        p_minor: 1250,
        p_event: "wke-test",
        p_session: "scs-test",
        p_status: "completed",
      });
      if (paid) return Response.json({ state: "completed" });
      paid = true;
      return Response.json({
        state: "completed",
        id: reference,
        guest: true,
        kind: "ticket",
        email: "guest@example.org",
        title: "Test",
      });
    }
    throw Error("unexpected call");
  });
  for (const guest of [true, false]) {
    const mode = await checkoutMode(guest);
    expect(mode).toBe("live");
    expect(
      await openAttempt({
        id: reference,
        mode: "live",
        guest,
        kind: "ticket",
        source_id: reference,
        destination: reference,
        minor: 1250,
        title: "Test",
        state: "pending",
        session_id: null,
      }),
    ).toBe(redirectUrl);
    expect(returns.at(-1)).toBe(
      (guest
        ? "https://www.example.org/guest"
        : "https://account.example.org/dashboard/payments") +
        "?checkout=" +
        reference,
    );
    for (const offline of [
      null,
      {
        "Orange Money": "Instructions",
        Afrimoney: "Instructions",
        Cash: "Instructions",
      },
    ]) {
      const methods = ticketCheckoutMethods(
        ["Monime"],
        false,
        !!mode,
        "",
        offline,
      );
      const view = renderToStaticMarkup(
        createElement(Payment, {
          methods,
          offline,
          instructions: "",
          preview: false,
          sandbox: false,
        }),
      );
      expect(view).toContain("Continue to Monime");
      for (const m of ["Orange Money", "Afrimoney", "Cash"])
        expect(view.includes('value="' + m + '"')).toBe(!!offline);
      expect(view).not.toContain('disabled=""');
    }
  }
  const raw = JSON.stringify({
    event: { id: "wke-test", name: "checkout_session.completed" },
    object: { type: "checkout_session", id: "scs-test" },
  });
  const t = Math.floor(Date.now() / 1000);
  const sig =
    "t=" +
    t +
    ",v1=" +
    createHmac("sha256", secret)
      .update(t + "_" + raw)
      .digest("base64");
  for (let i = 0; i < 2; i++)
    expect(
      (
        await POST(
          new Request("https://account.example.org/api/webhooks/monime/live", {
            method: "POST",
            headers: { "monime-signature": sig },
            body: raw,
          }),
          { params: Promise.resolve({ mode: "live" }) },
        )
      ).status,
    ).toBe(204);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      to: "guest@example.org",
      buttonUrl: "https://www.example.org/guest?checkout=" + reference,
    }),
  );
});
