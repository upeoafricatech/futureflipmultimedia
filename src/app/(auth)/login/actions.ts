"use server";

import { formVerified } from "@/lib/turnstile";
import { redirect } from "next/navigation";
import { z } from "zod";
import { memberOrigin } from "@/lib/member-origin";
import { getPublicEnv } from "@/lib/env";
import { isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const nextFieldSchema = z.string().max(512).optional();
const googleEntrySchema = z.enum(["login", "signup"]);

export async function startGoogleSignIn(entry: string, formData: FormData) {
  const parsedEntry = googleEntrySchema.safeParse(entry);
  const page = parsedEntry.success ? parsedEntry.data : "login";
  const nextField = formData.get("next");
  const parsed = nextFieldSchema.safeParse(
    typeof nextField === "string" ? nextField : undefined,
  );
  const next = safeNextPath(parsed.success ? parsed.data : undefined);

  function fail(code: "unconfigured" | "oauth" | "challenge"): never {
    redirect(
      `/${page}?next=${encodeURIComponent(next)}&method=google&error=${code}`,
    );
  }

  if (!isGoogleSignInConfigured()) {
    fail("unconfigured");
  }
  if (!(await formVerified(formData.get("challenge"), "google"))) {
    fail("challenge");
  }

  const env = getPublicEnv();
  const siteUrl = await memberOrigin();
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  if (!siteUrl || !supabaseUrl) {
    fail("unconfigured");
  }

  const supabase = await createClient();
  const redirectTo = new URL("/auth/callback", siteUrl);
  redirectTo.searchParams.set("next", next);
  redirectTo.searchParams.set("google", page);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectTo.toString(),
      scopes: "openid email profile",
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) {
    fail("oauth");
  }

  let target: URL;
  try {
    target = new URL(data.url);
  } catch {
    fail("oauth");
  }

  let allowed: URL;
  try {
    allowed = new URL(supabaseUrl);
  } catch {
    fail("unconfigured");
  }

  if (target.origin !== allowed.origin) {
    fail("oauth");
  }

  redirect(target.toString());
}
