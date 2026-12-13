import "server-only";
import { createClient } from "@supabase/supabase-js";
import { openSecrets, sealSecrets } from "./billing";
import {
  credentials,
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
  const value = process.env.MONIME_ACCOUNT_ORIGIN || "";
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
    const parsed = credentials.safeParse({ mode, ...fields });
    if (!parsed.success)
      return "Enter all three credentials for the selected environment.";
    const { count, error } = await db
      .from("event_passes")
      .select("id", { count: "exact", head: true })
      .eq("checkout_mode", mode)
      .eq("state", "pending");
    if (error || count)
      return "Resolve pending checkouts before replacing credentials.";
    const ciphertext = sealSecrets(parsed.data);
    if (!ciphertext) return "Encryption unavailable.";
    const saved = await db.from("billing_secrets").upsert({
      method_id: id,
      ciphertext,
      updated_at: new Date().toISOString(),
    });
    if (saved.error) return "Credentials could not be saved.";
  } else if (enabled && !current.keys) return "Enter credentials first.";
  const { error } = await db
    .from("billing_methods")
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq("id", id);
  return error ? "Settings could not be saved." : null;
}
export async function availableGateway() {
  const mode = paymentMode(),
    g = await gateway(mode);
  return g?.enabled && g.keys && accountOrigin() ? g.keys : null;
}
type Session = Awaited<ReturnType<typeof requestSession>>;
async function settle(keys: Credentials, s: Session, event?: string) {
  const { error, data } = await service().rpc("settle_checkout", {
    p_id: s.reference,
    p_mode: keys.mode,
    p_session: s.id,
    p_minor: s.minor,
    p_status: s.status,
    p_event: event,
  });
  if (error) throw Error("Payment reconciliation failed");
  return data as string;
}
export async function reconcile(keys: Credentials, id: string, event?: string) {
  const s = await requestSession(keys, { id });
  const { data: bound } = await service()
    .from("event_passes")
    .select("id")
    .eq("checkout_session", s.id)
    .eq("checkout_mode", keys.mode)
    .maybeSingle();
  if (bound?.id !== s.reference) throw Error("Unexpected checkout");
  return settle(keys, s, event);
}
export async function startCheckout(
  member: string,
  order: { event: string; tier: string; price: number },
) {
  const keys = await availableGateway(),
    origin = accountOrigin();
  if (!keys || !origin) return "/dashboard/tickets?error=gateway";
  const db = service();
  const { data: id, error } = await db.rpc("reserve_checkout", {
    p_member: member,
    p_event: order.event,
    p_tier: order.tier,
    p_price: order.price,
    p_mode: keys.mode,
  });
  if (error)
    return (
      "/dashboard/tickets?error=" +
      (error.message === "sold_out" ? "sold" : "invalid")
    );
  const path = "/dashboard/tickets?ticket=" + id;
  const { data: pass } = await db
    .from("event_passes")
    .select("checkout_mode,checkout_session,state,tier_name,price_sle")
    .eq("id", id)
    .eq("member_id", member)
    .single();
  if (!pass || pass.state !== "pending" || pass.checkout_mode !== keys.mode)
    return path;
  try {
    const s = await requestSession(
      keys,
      pass.checkout_session
        ? { id: pass.checkout_session }
        : {
            pass: id,
            minor: Math.round(Number(pass.price_sle) * 100),
            name: pass.tier_name,
            returnUrl: origin + path,
          },
    );
    if (s.reference !== id) throw Error("Invalid reservation");
    if ((await settle(keys, s)) !== "pending") return path;
    const url = new URL(s.redirectUrl ?? "");
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.hostname !== "checkout.monime.io"
    )
      throw Error("Invalid payment URL");
    return url.href;
  } catch {
    // A buyer cannot pay before the redirect. Release only an unbound hold;
    // a parallel request may have already attached a session.
    if (!pass.checkout_session)
      await db
        .from("event_passes")
        .update({ state: "rejected" })
        .eq("id", id)
        .eq("state", "pending")
        .is("checkout_session", null);
    return "/dashboard/tickets?error=gateway";
  }
}
