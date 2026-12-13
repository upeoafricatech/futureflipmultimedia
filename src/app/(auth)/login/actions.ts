"use server";

import { formVerified } from "@/lib/turnstile";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountOrigin, getPublicEnv } from "@/lib/env";
import { isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const nextFieldSchema = z.string().max(512).optional();

function fail(next: string, code: "unconfigured" | "oauth"): never {
  redirect(`/login?next=${encodeURIComponent(next)}&error=${code}`);
}

export async function startGoogleSignIn(formData: FormData) {
  const nextField = formData.get("next");
  const parsed = nextFieldSchema.safeParse(
    typeof nextField === "string" ? nextField : undefined,
  );
  const next = safeNextPath(parsed.success ? parsed.data : undefined);

  if (!(await formVerified(formData.get("challenge"), "google")))
    fail(next, "oauth");
  if (!isGoogleSignInConfigured()) {
    fail(next, "unconfigured");
  }

  const env = getPublicEnv();
  const siteUrl = accountOrigin();
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  if (!siteUrl || !supabaseUrl) {
    fail(next, "unconfigured");
  }

  const supabase = await createClient();
  const redirectTo = new URL("/auth/callback", siteUrl);
  redirectTo.searchParams.set("next", next);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectTo.toString(),
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) {
    fail(next, "oauth");
  }

  let target: URL;
  try {
    target = new URL(data.url);
  } catch {
    fail(next, "oauth");
  }

  let allowed: URL;
  try {
    allowed = new URL(supabaseUrl);
  } catch {
    fail(next, "unconfigured");
  }

  if (target.origin !== allowed.origin) {
    fail(next, "oauth");
  }

  redirect(target.toString());
}
