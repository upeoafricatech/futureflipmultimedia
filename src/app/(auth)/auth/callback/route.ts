import type { NextRequest } from "next/server";
import { safeNextPath } from "@/lib/auth";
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

  const signin = `/login?next=${encodeURIComponent(next)}`;
  if (!code) return redirectHere(signin + "&error=confirmation");

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return redirectHere(signin + "&error=callback");
  }

  return redirectHere(next);
}
