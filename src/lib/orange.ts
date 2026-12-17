import "server-only";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { sealSecrets, openSecrets } from "./billing";
import type { Mode } from "./monime";

// The merchant contract determines units and the approved checkout hostname.
// An explicit environment profile is required even when the owner enables Billing.
const setting = z.string().trim().min(1).max(4096);
const profile = z.object({
  client: setting,
  secret: setting,
  merchant: setting,
  country: z.enum(["dev", "sl"]),
  host: z.string().regex(/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/),
  units: z.enum(["major", "minor"]),
  currency: z.literal("SLE"),
});
export function orangeConfig(mode: Mode) {
  const env = process.env,
    prefix = mode === "live" ? "ORANGE_LIVE_" : "ORANGE_SANDBOX_";
  const read = (s: string) => env[prefix + s]?.trim();
  const config = profile.safeParse({
    client: read("CLIENT_ID"),
    secret: read("CLIENT_SECRET"),
    merchant: read("MERCHANT_KEY"),
    country: read("API_COUNTRY"),
    host: read("CHECKOUT_HOST"),
    currency: read("CURRENCY"),
    units: read("AMOUNT_UNIT"),
  }).data;
  return config?.country === (mode === "live" ? "sl" : "dev") ? config : null;
}
type Config = z.infer<typeof profile>;
function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
export const orangeSettings = cache(async (mode: Mode) => {
  const ready = !!orangeConfig(mode);
  if (!process.env.SUPABASE_SECRET_KEY)
    return { ready, enabled: false, installed: false };
  const { data } = await db()
    .from("billing_methods")
    .select("enabled")
    .eq("id", "orange_" + mode)
    .maybeSingle();
  return { ready, enabled: !!data?.enabled, installed: !!data };
});
export async function setOrange(mode: Mode, enabled: boolean) {
  if (enabled && !orangeConfig(mode)) throw Error("Incomplete Orange profile");
  const { error } = await db()
    .from("billing_methods")
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq("id", "orange_" + mode)
    .select("enabled")
    .single();
  if (error) throw Error("Orange unavailable");
}
const stored = z.object({
  pay_token: setting,
  notif_token: setting,
  payment_url: z.url().max(2048),
});
const record = z.object({
  minor: z.int().positive(),
  state: z.string(),
  mode: z.enum(["live", "sandbox"]),
  claimed: z.boolean(),
  cipher: z.string().nullable(),
});
async function session(
  id: string,
  action: "claim" | "read" | "bind",
  cipher?: string,
) {
  const { data, error } = await db().rpc("orange_session", {
    p_id: z.uuid().parse(id),
    p_action: action,
    p_cipher: cipher,
  });
  if (error) throw Error("Orange order unavailable");
  return record.parse(data);
}
async function request(
  config: Config,
  path: "webpayment" | "transactionstatus",
  fields: Record<string, unknown>,
) {
  const opts = {
    method: "POST",
    cache: "no-store",
    redirect: "error",
  } as const;
  const token = await fetch("https://api.orange.com/oauth/v3/token", {
    ...opts,
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(config.client + ":" + config.secret).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!token.ok) throw Error("Orange authorization failed");
  const access = setting.parse((await token.json()).access_token);
  const res = await fetch(
    "https://api.orange.com/orange-money-webpay/" +
      config.country +
      "/v1/" +
      path,
    {
      ...opts,
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: "Bearer " + access,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(fields),
    },
  );
  if (!res.ok) throw Error("Orange request failed");
  return res.json();
}
export function orangeAmount(minor: number, units: Config["units"]) {
  z.int().positive().parse(minor);
  return units === "major" ? minor / 100 : minor;
}
function checkedUrl(value: string, config: Config) {
  const url = new URL(value);
  if (url.origin !== "https://" + config.host || url.username || url.password)
    throw Error("Unexpected payment host");
  return url.href;
}
export async function openOrange(
  id: string,
  mode: Mode,
  returnUrl: string,
  origin: string,
) {
  const config = orangeConfig(mode);
  if (!config || !(await orangeSettings(mode)).enabled)
    throw Error("Orange disabled");
  const order = await session(id, "claim");
  if (order.mode !== mode || order.state !== "pending")
    throw Error("Order changed");
  if (order.cipher)
    return checkedUrl(
      stored.parse(openSecrets(order.cipher)).payment_url,
      config,
    );
  if (!order.claimed) throw Error("Payment already starting");
  const result = stored.parse(
    await request(config, "webpayment", {
      merchant_key: config.merchant,
      currency: config.currency,
      order_id: id,
      amount: orangeAmount(order.minor, config.units),
      return_url: returnUrl,
      cancel_url: returnUrl,
      notif_url: origin + "/api/webhooks/orange/" + id,
      lang: "en",
      reference: "FutureFlip",
    }),
  );
  const url = checkedUrl(result.payment_url, config);
  const encrypted = sealSecrets(result);
  if (!encrypted) throw Error("Payment storage unavailable");
  await session(id, "bind", encrypted);
  return url;
}
export async function verifyOrange(id: string, notification?: string) {
  const order = await session(id, "read");
  const config = orangeConfig(order.mode);
  if (!config || !order.cipher) throw Error("Order unavailable");
  const details = stored.parse(openSecrets(order.cipher));
  if (notification !== undefined) {
    const a = Buffer.from(notification),
      b = Buffer.from(details.notif_token);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  }
  const amount = orangeAmount(order.minor, config.units);
  const data = await request(config, "transactionstatus", {
    order_id: id,
    amount,
    pay_token: details.pay_token,
  });
  const result = z
    .object({
      status: z.enum(["SUCCESS", "FAILED", "EXPIRED", "PENDING", "INITIATED"]),
      order_id: z.literal(id).optional(),
      amount: z.literal(amount).optional(),
      currency: z.literal("SLE").optional(),
      pay_token: z.literal(details.pay_token).optional(),
    })
    .parse(data);
  const status =
    result.status === "SUCCESS"
      ? "completed"
      : result.status === "FAILED"
        ? "cancelled"
        : result.status === "EXPIRED"
          ? "expired"
          : "pending";
  return {
    mode: order.mode,
    id: "om-" + id,
    reference: id,
    minor: order.minor,
    status,
  } as const;
}
