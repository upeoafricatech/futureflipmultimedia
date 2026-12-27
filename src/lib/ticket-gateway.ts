import { orangeSettings, openOrange, verifyOrange } from "./orange";
import { z } from "zod";
import { sendHtml, escapeHtml } from "./notify";
import { modes, hostedId } from "./monime";
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { openSecrets, sealSecrets } from "./billing";
import {
  credentials,
  mergeCredentials,
  requestSession,
  type Credentials,
  type Mode,
} from "./monime";
import { cache } from "react";

// No user cookies. Only expose bounded operations to authenticated actions or verified webhooks.
function service() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Error("Payment storage unavailable");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
export function paymentMode(): Mode {
  return process.env.MONIME_MODE === "live" ? "live" : "sandbox";
}
export function accountOrigin() {
  const host = process.env.NEXT_PUBLIC_ACCOUNT_HOST?.trim();
  const value =
    process.env.MONIME_ACCOUNT_ORIGIN?.trim() ||
    (host && /^[a-z0-9.-]+$/i.test(host) ? "https://" + host : "");
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
    )
      return url.origin;
  } catch {}
  return null;
}
export const gateway = cache(async (mode: Mode) => {
  if (!process.env.SUPABASE_SECRET_KEY) return null;
  const db = service(),
    id = "monime_" + mode;
  const [config, saved] = await Promise.all([
    db.from("billing_methods").select("enabled").eq("id", id).single(),
    db
      .from("billing_secrets")
      .select("ciphertext")
      .eq("method_id", id)
      .maybeSingle(),
  ]);
  if (config.error || saved.error) return null;
  const keys = credentials.safeParse(
    saved.data
      ? openSecrets(saved.data.ciphertext)
      : {
          mode,
          space: process.env.MONIME_SPACE_ID,
          token: process.env.MONIME_ACCESS_TOKEN,
          secret: process.env.MONIME_WEBHOOK_SECRET,
        },
  );
  return {
    stored: !!saved.data,
    enabled: !!config.data.enabled,
    keys: keys.success && keys.data.mode === mode ? keys.data : null,
  };
});
export async function saveGateway(
  mode: Mode,
  enabled: boolean,
  fields: { space: string; token: string; secret: string },
) {
  const current = await gateway(mode);
  if (!current) return "Editing is currently unavailable.";
  const db = service(),
    id = "monime_" + mode;
  if (fields.space || fields.token || fields.secret) {
    // Never copy deployment secrets into owner-readable billing storage.
    const parsed = mergeCredentials(
      mode,
      fields,
      current.stored ? current.keys : null,
    );
    if (!parsed.keys) return parsed.error;
    const { count, error } = await db
      .from("event_passes")
      .select("id", { count: "exact", head: true })
      .eq("checkout_mode", mode)
      .eq("state", "pending");
    const held = await db.rpc("hosted_pending", { p_mode: mode });
    if (error || held.error)
      return "Unable to check for pending payments. Please retry.";
    if (count || held.data)
      return "Resolve pending checkouts before replacing credentials.";
    const ciphertext = sealSecrets(parsed.keys);
    if (!ciphertext) return "Encryption unavailable.";
    const saved = await db
      .from("billing_secrets")
      .upsert({
        method_id: id,
        ciphertext,
        updated_at: new Date().toISOString(),
      })
      .select("ciphertext")
      .single();
    if (saved.error || saved.data.ciphertext !== ciphertext)
      return "Credentials could not be saved.";
  } else if (enabled && !current.keys) return "Enter credentials first.";
  const { error } = await db
    .from("billing_methods")
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("enabled")
    .single();
  return error ? "Settings could not be saved." : null;
}
// The checkout RPC enforces exactly one mode per database. An environment
// default for the diagnostics tab must never override the owner's switch.
export const checkoutEnvironment = cache(async (): Promise<Mode | null> => {
  if (!process.env.SUPABASE_SECRET_KEY) return null;
  const { data, error } = await service().rpc("hosted_enabled", {
    p_mode: "live",
  });
  if (error || typeof data !== "boolean") return null;
  if (data) return "live";
  const sandbox = await service().rpc("hosted_enabled", { p_mode: "sandbox" });
  return !sandbox.error && sandbox.data === true ? "sandbox" : null;
});
export const availableGateway = cache(async () => {
  if (!accountOrigin()) return null;
  const mode = await checkoutEnvironment();
  if (!mode) return null;
  const g = await gateway(mode);
  return g?.enabled ? g.keys : null;
});
export async function checkoutMode(guest = false) {
  if (guest && !originFor(true)) return null;
  return (await availableGateway())?.mode ?? null;
}
export const checkoutOptions = cache(async (guest = false) => {
  const mode = await checkoutEnvironment();
  if (!mode || !accountOrigin() || !originFor(guest)) return null;
  const [monime, orange] = await Promise.all([
    availableGateway(),
    orangeSettings(mode),
  ]);
  return monime || (orange.enabled && orange.ready)
    ? { mode, monime: !!monime, orange: orange.enabled && orange.ready }
    : null;
});
export type Buyer =
  { member: string; token?: never } | { member?: never; token: string };
type Order =
  | {
      kind: "ticket";
      target: string;
      tier: string;
      price: number;
      holder?: string;
      quantity?: number;
    }
  | {
      kind: "vote";
      target: string;
      pick: string;
      revision: number;
      price: number;
    }
  | { kind: "class"; target: string; price: number };
const attempt = z.object({
  id: z.uuid(),
  kind: z.enum(["ticket", "class", "vote"]),
  title: z.string(),
  source_id: z.uuid(),
  destination: z.uuid(),
  minor: z.int().positive(),
  guest: z.boolean(),
  mode: modes,
  session_id: hostedId.nullable(),
  provider: z.enum(["Monime", "Orange Web"]).optional(),
  state: z.enum(["pending", "completed", "cancelled", "expired", "exception"]),
});
export type Attempt = z.infer<typeof attempt>;
const identity = (buyer: Buyer) => ({
  p_member: buyer.member ?? null,
  p_token: buyer.token ?? null,
});
export async function historyFor(buyer: Buyer, id?: string) {
  const { data, error } = await service().rpc("hosted_history", {
    ...identity(buyer),
    p_id: id ?? null,
  });
  if (error) throw Error("Order unavailable");
  return z.array(attempt).parse(data);
}
export async function abandon(buyer: Buyer, id: string) {
  const { error } = await service().rpc("abandon_hosted", {
    ...identity(buyer),
    p_id: id,
  });
  if (error) throw Error("Checkout changed");
}
function pathFor(h: Pick<Attempt, "guest" | "id">) {
  return (h.guest ? "/guest" : "/dashboard/payments") + "?checkout=" + h.id;
}
function originFor(guest: boolean) {
  if (!guest) return accountOrigin();
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "");
    return url.protocol === "https:" && !url.username && !url.password
      ? url.origin
      : null;
  } catch {
    return null;
  }
}
type Session = Awaited<ReturnType<typeof requestSession>>;
async function settle(
  keys: Pick<Credentials, "mode">,
  s: Pick<Session, "reference" | "id" | "minor" | "status">,
  event?: string,
) {
  const { error, data } = await service().rpc("resolve_hosted", {
    p_id: s.reference,
    p_mode: keys.mode,
    p_session: s.id,
    p_minor: s.minor,
    p_status: s.status,
    p_event: event ?? null,
  });
  if (error || !data?.state) throw Error("Payment reconciliation failed");
  // Only the first terminal transition returns a delivery address.
  if (data.email && !data.email.endsWith("@guest.invalid")) {
    const exception = data.state === "exception";
    const heading =
      (keys.mode === "sandbox" ? "Sandbox · " : "") +
      (exception ? "Payment needs attention" : "Payment confirmed");
    const note = exception
      ? "We received your payment but could not complete the order. Please contact support. Do not pay again."
      : data.kind === "vote"
        ? "Your vote has been counted."
        : data.kind === "class"
          ? "Your class is ready."
          : keys.mode === "sandbox"
            ? "Your test ticket is ready. No admission."
            : "Your ticket is ready.";
    const origin = originFor(data.guest);
    if (origin)
      try {
        await sendHtml({
          to: data.email,
          subject: heading,
          heading,
          preview: note,
          body: escapeHtml(data.title) + "<br/>" + note,
          buttonLabel: data.guest
            ? "Verify email and view order"
            : "View order",
          buttonUrl: origin + pathFor(data),
        });
      } catch {
        /* The payment is durable even if email delivery fails. */
      }
  }
  return data.state as string;
}
export async function reconcileOrange(id: string, notification?: string) {
  const verified = await verifyOrange(id, notification);
  if (!verified) return null;
  return settle(verified, verified);
}
export async function reconcile(
  keys: Credentials,
  id: string,
  event?: string,
  expected?: string,
) {
  const session = await requestSession(keys, { id });
  if (expected && session.reference !== expected)
    throw Error("Checkout mismatch");
  return settle(keys, session, event);
}
export async function openAttempt(h: Attempt) {
  const path = pathFor(h);
  if (h.state !== "pending") return path;
  const origin = originFor(h.guest);
  if (h.provider === "Orange Web") {
    const account = accountOrigin();
    if (!origin || !account || h.mode !== (await checkoutEnvironment()))
      throw Error("Unavailable");
    try {
      if (h.session_id && (await reconcileOrange(h.id)) !== "pending")
        return path;
      return await openOrange(h.id, h.mode, origin + path, account);
    } catch {
      return path + "&delayed=1";
    }
  }
  const keys = await availableGateway();
  if (!keys || h.mode !== keys.mode || !origin) throw Error("Unavailable");
  try {
    const s = await requestSession(
      keys,
      h.session_id
        ? { id: h.session_id }
        : {
            pass: h.id,
            minor: h.minor,
            name: h.title,
            returnUrl: origin + path,
          },
    );
    if (s.reference !== h.id || s.minor !== h.minor) throw Error("Mismatch");
    if ((await settle(keys, s)) !== "pending") return path;
    const url = new URL(s.redirectUrl ?? "");
    if (
      url.origin !== "https://checkout.monime.io" ||
      url.username ||
      url.password
    )
      throw Error("Invalid destination");
    return url.href;
  } catch {
    // Keep the same reservation and idempotency key across ambiguous timeouts.
    return path + "&delayed=1";
  }
}
export async function beginHosted(
  buyer: Buyer,
  order: Order & { provider?: "Orange Web" | "Monime" },
) {
  const options = await checkoutOptions(!!buyer.token);
  if (
    !options ||
    !(order.provider === "Orange Web" ? options.orange : options.monime)
  )
    throw Error("Unavailable");
  const { data, error } = await service().rpc("begin_hosted", {
    ...identity(buyer),
    p_mode: options.mode,
    p_order: {
      ...order,
      minor:
        Math.round(order.price * 100) *
        (order.kind === "ticket" ? (order.quantity ?? 1) : 1),
    },
  });
  if (error) throw Error("Order unavailable");
  return openAttempt(attempt.parse(data));
}
export async function startCheckout(
  member: string,
  order: {
    event: string;
    tier: string;
    price: number;
    quantity?: number;
    method?: string;
  },
) {
  return beginHosted(
    { member },
    {
      kind: "ticket",
      target: order.event,
      provider: order.method === "Orange Web" ? "Orange Web" : "Monime",
      tier: order.tier,
      quantity: order.quantity,
      price: order.price,
    },
  );
}
