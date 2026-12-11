import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const APP_ROLES = ["admin", "editor", "instructor", "member"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export const STAFF_ROLES = [
  "admin",
  "editor",
  "instructor",
] as const satisfies readonly AppRole[];

export function isAppRole(value: unknown): value is AppRole {
  return (
    typeof value === "string" &&
    (APP_ROLES as readonly string[]).includes(value)
  );
}

export function isStaff(roles: readonly AppRole[]) {
  return roles.some((role) =>
    (STAFF_ROLES as readonly AppRole[]).includes(role),
  );
}

export function hasAnyRole(
  userRoles: readonly AppRole[],
  allowed: readonly AppRole[],
) {
  return allowed.some((role) => userRoles.includes(role));
}

export function isSupabaseConfigured() {
  try {
    const env = getPublicEnv();
    return Boolean(
      env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
  } catch {
    return false;
  }
}

/** Public site URL plus Supabase publishable config. The OAuth callback route is separate. */
export function isGoogleSignInConfigured() {
  try {
    const env = getPublicEnv();
    return Boolean(
      env.NEXT_PUBLIC_SITE_URL &&
        env.NEXT_PUBLIC_SUPABASE_URL &&
        env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
  } catch {
    return false;
  }
}

/**
 * Accept `next` only when it is a same-site path with a single leading slash.
 * Blocks protocol-relative URLs and a redirect back onto the login screen.
 */
export function safeNextPath(value: unknown, fallback = "/dashboard") {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return fallback;
  if (raw.length === 0 || raw.length > 512) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }
  if (raw.includes("\\") || raw.includes("://") || raw.includes("\0")) {
    return fallback;
  }
  if (raw === "/login" || raw.startsWith("/login/") || raw.startsWith("/login?")) {
    return fallback;
  }
  return raw;
}

export const getClaims = cache(async () => {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) return null;
    return data.claims;
  } catch {
    return null;
  }
});

export async function requireUser(nextPath = "/dashboard") {
  const claims = await getClaims();
  if (!claims?.sub) {
    const next = safeNextPath(nextPath);
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return claims;
}

export const getUserRoles = cache(async (): Promise<AppRole[]> => {
  const claims = await getClaims();
  if (!claims?.sub) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", claims.sub);

    if (error || !data) return [];

    return data
      .map((row: { role: unknown }) => row.role)
      .filter(isAppRole);
  } catch {
    return [];
  }
});

export async function hasRole(role: AppRole) {
  const roles = await getUserRoles();
  return roles.includes(role);
}

export async function requireAnyRole(
  roles: readonly AppRole[],
  nextPath = "/dashboard",
) {
  await requireUser(nextPath);
  const userRoles = await getUserRoles();
  if (!hasAnyRole(userRoles, roles)) {
    redirect("/dashboard");
  }
  return userRoles;
}

export type OwnProfile = {
  fullName: string | null;
  suspended: boolean;
};

export const getOwnProfile = cache(async (): Promise<OwnProfile | null> => {
  const claims = await getClaims();
  if (!claims?.sub) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, suspended_at")
      .eq("id", claims.sub)
      .maybeSingle();

    if (error || !data) return null;

    const row = data as {
      full_name: unknown;
      suspended_at: unknown;
    };
    const fullName =
      typeof row.full_name === "string" && row.full_name.trim()
        ? row.full_name.trim()
        : null;

    return {
      fullName,
      suspended: row.suspended_at != null && row.suspended_at !== "",
    };
  } catch {
    return null;
  }
});
