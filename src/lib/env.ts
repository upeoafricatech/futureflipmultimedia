import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_ADMIN_HOST: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1).optional(),
  CLOUDFLARE_STREAM_API_TOKEN: z.string().min(1).optional(),
  CLOUDFLARE_STREAM_SIGNING_KEY_ID: z.string().min(1).optional(),
  CLOUDFLARE_STREAM_SIGNING_KEY: z.string().min(1).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  EMAIL_API_KEY: z.string().min(1).optional(),
  MONIME_SPACE_ID: z.string().min(1).optional(),
  MONIME_ACCESS_TOKEN: z.string().min(1).optional(),
  MONIME_WEBHOOK_SECRET: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_ADMIN_HOST: process.env.NEXT_PUBLIC_ADMIN_HOST,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
}

/** Staff console host, e.g. console.futureflipmultimedia.com */
export function getAdminHost() {
  return getPublicEnv().NEXT_PUBLIC_ADMIN_HOST?.toLowerCase() ?? null;
}

export function getAdminOrigin() {
  const host = getAdminHost();
  if (!host) return null;
  return `https://${host}`;
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    ...getPublicEnv(),
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_STREAM_API_TOKEN: process.env.CLOUDFLARE_STREAM_API_TOKEN,
    CLOUDFLARE_STREAM_SIGNING_KEY_ID: process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID,
    CLOUDFLARE_STREAM_SIGNING_KEY: process.env.CLOUDFLARE_STREAM_SIGNING_KEY,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    EMAIL_API_KEY: process.env.EMAIL_API_KEY,
    MONIME_SPACE_ID: process.env.MONIME_SPACE_ID,
    MONIME_ACCESS_TOKEN: process.env.MONIME_ACCESS_TOKEN,
    MONIME_WEBHOOK_SECRET: process.env.MONIME_WEBHOOK_SECRET,
  });
}

export function requireSupabasePublicEnv() {
  const env = getPublicEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function accountOrigin() {
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  if (!site || ["localhost", "127.0.0.1"].includes(new URL(site).hostname)) return site;
  return "https://" + (process.env.NEXT_PUBLIC_ACCOUNT_HOST || "account.futureflipmultimedia.com");
}
