import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "crypto";
import { company } from "@/lib/content";
import { createServiceClient } from "@/lib/console-supabase/server";

export const BILLING_METHODS = ["bank"] as const;
export type BillingMethodId = (typeof BILLING_METHODS)[number];

export type BillingCard = {
  id: BillingMethodId;
  enabled: boolean;
  configured: boolean;
  publicConfig: Record<string, string>;
};

export type InvoicePayLink = {
  id: BillingMethodId;
  label: string;
  url: string;
  color: string;
};

type MethodRow = {
  id: string;
  enabled: boolean;
  public_config: Record<string, string> | null;
};

type Db = {
  from: (table: string) => {
    select: (columns: string) => Query;
    upsert: (
      values: Record<string, unknown>,
      options?: { onConflict: string },
    ) => Promise<{ error: { message: string } | null }>;
    update: (values: Record<string, unknown>) => Query;
  };
};

interface Query extends PromiseLike<{
  data: unknown;
  error: { message: string } | null;
}> {
  eq: (column: string, value: string) => Query;
  in: (column: string, value: string[]) => Query;
  maybeSingle: () => Promise<{
    data: Record<string, unknown> | null;
    error: { message: string } | null;
  }>;
}

const LABELS: Record<BillingMethodId, string> = {
  bank: "Bank transfer",
};

const COLORS: Record<BillingMethodId, string> = {
  bank: "#0b0e14",
};

function key() {
  const material = process.env.SUPABASE_SECRET_KEY;
  if (!material) return null;
  return scryptSync(material, "futureflip-billing-v1", 32);
}

export function sealSecrets(value: Record<string, string>) {
  const secretKey = key();
  if (!secretKey) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secretKey, iv);
  const body = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

export function openSecrets(payload: string) {
  const secretKey = key();
  if (!secretKey) return null;
  try {
    const buf = Buffer.from(payload, "base64");
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const body = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", secretKey, iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([
      decipher.update(body),
      decipher.final(),
    ]).toString("utf8");
    const parsed = JSON.parse(json) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [name, value] of Object.entries(parsed)) {
      if (typeof value === "string") out[name] = value;
    }
    return out;
  } catch {
    return null;
  }
}

async function db() {
  const service = await createServiceClient();
  return service ? (service as unknown as Db) : null;
}

function asConfig(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [name, item] of Object.entries(value)) {
    if (typeof item === "string") out[name] = item;
  }
  return out;
}

export function isBillingMethod(value: string): value is BillingMethodId {
  return (BILLING_METHODS as readonly string[]).includes(value);
}

function bankReady(config: Record<string, string>) {
  return Boolean(
    config.bank_name && config.account_name && config.account_number,
  );
}
export async function billingCards(): Promise<BillingCard[]> {
  const client = await db();
  const result = await client
    ?.from("billing_methods")
    .select("id, enabled, public_config")
    .in("id", [...BILLING_METHODS]);
  const rows = (result?.data ?? []) as MethodRow[];
  return BILLING_METHODS.map((id) => {
    const row = rows.find((item) => item.id === id);
    const publicConfig = asConfig(row?.public_config);
    return {
      id,
      enabled: Boolean(row?.enabled),
      configured: bankReady(publicConfig),
      publicConfig,
    };
  });
}

export async function saveBillingMethod(input: {
  id: BillingMethodId;
  enabled: boolean;
  publicConfig: Record<string, string>;
  secrets: Record<string, string>;
}) {
  const client = await db();
  if (!client)
    return {
      ok: false as const,
      error: "Billing storage is not configured on this server.",
    };
  const publicConfig: Record<string, string> = {};
  for (const [name, value] of Object.entries(input.publicConfig)) {
    const clean = value.trim().slice(0, 240);
    if (clean) publicConfig[name] = clean;
  }
  if (input.enabled && !bankReady(publicConfig))
    return {
      ok: false as const,
      error: "Add the bank name, account name, and account number.",
    };
  const saved = await client.from("billing_methods").upsert(
    {
      id: input.id,
      enabled: input.enabled,
      public_config: publicConfig,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (saved.error) return { ok: false as const, error: saved.error.message };
  return { ok: true as const };
}

export async function invoicePayLinks(
  invoiceId: string,
  origin = company.domain,
): Promise<InvoicePayLink[]> {
  const cards = await billingCards();
  const links: InvoicePayLink[] = [];
  for (const card of cards) {
    if (!card.enabled || !card.configured) continue;
    const label = `Pay with ${LABELS[card.id]}`;
    links.push({
      id: card.id,
      label,
      url: `${origin}/invoice/${invoiceId}?pay=${card.id}`,
      color: COLORS[card.id],
    });
  }
  return links;
}

export function billingLabel(id: BillingMethodId) {
  return LABELS[id];
}
