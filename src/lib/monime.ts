import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const modes = z.enum(["sandbox", "live"]);
export type Mode = z.infer<typeof modes>;
export const credentials = z
  .object({
    space: z
      .string()
      .trim()
      .regex(/^spc-[A-Za-z0-9_-]+$/)
      .max(64),
    token: z
      .string()
      .trim()
      .regex(/^mon_\S+$/)
      .max(4096),
    secret: z.string().trim().min(1).max(4096),
    mode: modes,
  })
  .refine((v) => (v.mode === "sandbox") === v.token.startsWith("mon_test_"));
export type Credentials = z.infer<typeof credentials>;

export function mergeCredentials(
  mode: Mode,
  fields: Omit<Credentials, "mode">,
  saved: Credentials | null,
) {
  const previous = saved?.mode === mode ? saved : null;
  const result = credentials.safeParse({
    mode,
    space: fields.space.trim() || previous?.space,
    token: fields.token.trim() || previous?.token,
    secret: fields.secret.trim() || previous?.secret,
  });
  if (result.success) return { keys: result.data };
  const field = result.error.issues[0].path[0];
  if (field === "space")
    return { error: "Enter a Space ID starting with spc-." };
  if (field === "secret") return { error: "Enter the webhook signing secret." };
  return {
    error:
      mode === "sandbox"
        ? "Enter a sandbox access token starting with mon_test_."
        : "Enter a live Monime access token.",
  };
}
export const checkoutId = z
  .string()
  .regex(/^(?:scs|cos|sps)-[a-zA-Z0-9_-]+$/)
  .max(128);
export const hostedId = z.union([
  checkoutId,
  z.string().regex(/^om-[a-f0-9-]{36}$/),
]);
export const notification = z.object({
  event: z.object({ id: z.string().min(1).max(150), name: z.string() }),
  object: z.object({ type: z.string(), id: z.string() }),
});
export function validSignature(
  raw: Buffer,
  header: string,
  secret: string,
  now = Date.now(),
) {
  const parts = header.split(",").map((s) => s.trim());
  const timestamp = parts.find((p) => p.startsWith("t="))?.slice(2);
  if (
    !timestamp ||
    !/^\d{10}$/.test(timestamp) ||
    Math.abs(now - Number(timestamp) * 1000) > 300000
  )
    return false;
  const expected = createHmac("sha256", secret)
    .update(timestamp + "_")
    .update(raw)
    .digest();
  return parts.some((p) => {
    if (!p.startsWith("v1=")) return false;
    const sig = Buffer.from(p.slice(3), "base64");
    return sig.length === expected.length && timingSafeEqual(sig, expected);
  });
}
const item = z.object({
  quantity: z.literal(1),
  price: z.object({
    currency: z.literal("SLE"),
    value: z.number().int().positive().safe(),
  }),
});
const result = z.object({
  id: checkoutId,
  reference: z.uuid(),
  status: z.enum(["pending", "completed", "expired", "cancelled"]),
  lineItems: z.object({ data: z.tuple([item]) }),
  redirectUrl: z.url().nullish(),
});
export function checkoutResult(
  json: unknown,
  expected: { id?: string; reference?: string; minor?: number },
) {
  const session = z
    .object({ success: z.literal(true), result })
    .parse(json).result;
  const minor = session.lineItems.data[0].price.value;
  if (
    (expected.id && expected.id !== session.id) ||
    (expected.reference && expected.reference !== session.reference) ||
    (expected.minor !== undefined && expected.minor !== minor)
  )
    throw Error("Checkout mismatch");
  return { ...session, minor };
}
function apiHeaders(keys: Credentials) {
  return {
    Authorization: "Bearer " + keys.token,
    "Monime-Space-Id": keys.space,
    "Monime-Version": "caph.2025-08-23",
  };
}
// A read-only probe. Never return the provider body or log headers.
export async function testGateway(keys: Credentials) {
  try {
    const response = await fetch(
      "https://api.monime.io/v1/checkout-sessions?limit=1",
      {
        method: "GET",
        headers: apiHeaders(keys),
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(9000),
      },
    );
    if (response.status === 401 || response.status === 403) return "denied";
    if (!response.ok) return "unavailable";
    return z
      .object({
        success: z.literal(true),
        result: z.array(z.unknown()).nullable(),
      })
      .safeParse(await response.json()).success
      ? "connected"
      : "unavailable";
  } catch {
    return "unavailable";
  }
}
export async function requestSession(
  keys: Credentials,
  operation:
    | { id: string }
    | { pass: string; minor: number; name: string; returnUrl: string },
) {
  const create = "pass" in operation;
  const url =
    "https://api.monime.io/v1/checkout-sessions" +
    (create ? "" : "/" + checkoutId.parse(operation.id));
  const res = await fetch(url, {
    method: create ? "POST" : "GET",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
    headers: {
      ...apiHeaders(keys),
      ...(create
        ? {
            "Idempotency-Key": operation.pass,
            "Content-Type": "application/json",
          }
        : {}),
    },
    body: create
      ? JSON.stringify({
          name: "FutureFlip checkout",
          reference: operation.pass,
          lineItems: [
            {
              type: "custom",
              name: operation.name.slice(0, 100),
              quantity: 1,
              price: { currency: "SLE", value: operation.minor },
            },
          ],
          successUrl: operation.returnUrl,
          cancelUrl: operation.returnUrl,
        })
      : undefined,
  });
  if (!res.ok) throw Error("Checkout unavailable");
  const json: unknown = await res.json();
  // The initial redirect response can omit expanded line items.
  if (create) {
    const created = z
      .object({
        success: z.literal(true),
        result: z.object({
          id: checkoutId,
          status: z.literal("pending"),
          redirectUrl: z.url(),
          reference: z.uuid().optional(),
        }),
      })
      .safeParse(json);
    if (created.success) {
      const s = created.data.result;
      if (s.reference && s.reference !== operation.pass)
        throw Error("Checkout mismatch");
      return {
        id: s.id,
        reference: operation.pass,
        minor: operation.minor,
        status: s.status,
        redirectUrl: s.redirectUrl,
      };
    }
  }
  return checkoutResult(
    json,
    create
      ? { reference: operation.pass, minor: operation.minor }
      : { id: operation.id },
  );
}
