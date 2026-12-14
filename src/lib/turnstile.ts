const ACTIONS = [
  "login",
  "signup",
  "recovery",
  "contact",
  "inquiry",
  "checkout",
  "guest",
  "ticket",
  "vote",
  "class",
  "google",
  "password",
  "preferences",
  "newsletter",
] as const;
export type TurnstileAction = (typeof ACTIONS)[number];

function remoteIp(ip: string) {
  const value = ip.trim();
  const v4 = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value);
  const v6 = value.includes(":") && /^[0-9a-fA-F:]+$/.test(value);
  return v4 || v6 ? value : undefined;
}

function allowedHostnames() {
  // Preview URLs change per deployment. Trust only the hostname supplied by
  // Vercel for this deployment, never a request header or a wildcard.
  if (process.env.VERCEL_ENV === "preview") {
    const host = process.env.VERCEL_URL?.trim().toLowerCase();
    return new Set(host ? [host] : []);
  }
  const fromEnv = process.env.TURNSTILE_HOSTNAMES;
  if (fromEnv) {
    return new Set(
      fromEnv
        .split(",")
        .map((h) => h.trim().toLowerCase())
        .filter(Boolean),
    );
  }
  if (process.env.NODE_ENV === "production") {
    return new Set([
      "www.futureflipmultimedia.com",
      "account.futureflipmultimedia.com",
      "console.futureflipmultimedia.com",
    ]);
  }
  return new Set(["localhost", "127.0.0.1"]);
}

export async function verifyTurnstile(
  token: string | undefined,
  ip: string,
  expectedAction: TurnstileAction,
) {
  const secret =
    process.env.TURNSTILE_SECRET_KEY || process.env.TURNSTILE_SECRET;
  if (
    !secret ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    !ACTIONS.includes(expectedAction)
  ) {
    return false;
  }

  const expectedHostnames = allowedHostnames();
  if (expectedHostnames.size === 0) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    const visitor = remoteIp(ip);
    if (visitor) body.set("remoteip", visitor);
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body,
      },
    );
    if (!res.ok) return false;
    const result = (await res.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    const host = (result.hostname ?? "").toLowerCase();
    return (
      result.success === true &&
      result.action === expectedAction &&
      expectedHostnames.has(host)
    );
  } catch {
    return false;
  }
}

export function protectionRequired() {
  return (
    process.env.NODE_ENV === "production" ||
    !!(
      process.env.TURNSTILE_SECRET_KEY ||
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
      process.env.TURNSTILE_SECRET
    )
  );
}
export async function formVerified(token: unknown, action: TurnstileAction) {
  if (!protectionRequired()) return true;
  return typeof token === "string" && verifyTurnstile(token, "", action);
}
