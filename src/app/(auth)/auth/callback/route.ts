import {
  clearRecovery,
  grantRecovery,
  hasRecovery,
  resetVerifier,
} from "@/lib/recovery";
import type { NextRequest } from "next/server";
import { hasMemberAccess, safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));

  // Keep the browser's host behind Docker and reverse proxies. An explicit
  // fragment also prevents a browser forwarding credentials from an email URL.
  function redirectHere(path: string) {
    const target = new URL(path, url.origin);
    const location =
      target.origin === url.origin && !target.pathname.startsWith("//")
        ? target.pathname + target.search
        : "/dashboard";
    return new Response(null, {
      status: 303,
      headers: { Location: location + "#_", "Cache-Control": "no-store" },
    });
  }

  const google = url.searchParams.get("google");
  const isGoogle = google === "signup" || google === "login";
  const entry = google === "signup" ? "/signup" : "/login";
  const retry = `${entry}?next=${encodeURIComponent(next)}${isGoogle ? "&method=google" : ""}`;
  const reset = next === "/auth/update-password";
  const expired = "/forgot-password?error=expired";
  if (reset && (!code || !(await hasRecovery("link", await resetVerifier()))))
    return redirectHere(expired);
  if (!code) {
    const error = isGoogle ? "oauth" : "confirmation";
    return redirectHere(`${retry}&error=${error}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (reset && error) return redirectHere(expired);
  if (error) {
    return redirectHere(retry + "&error=callback");
  }
  if (!(await hasMemberAccess(supabase))) {
    await supabase.auth.signOut({ scope: "local" });
    return redirectHere(retry + "&error=member_access");
  }

  if (reset) {
    const id = (await supabase.auth.getClaims()).data?.claims.session_id;
    if (!id) return redirectHere(expired);
    await clearRecovery("link");
    await grantRecovery("session", id);
    return redirectHere(next);
  }
  if (isGoogle) return redirectHere(next);
  return redirectHere(
    "/auth/complete?event=verified&next=" + encodeURIComponent(next),
  );
}
