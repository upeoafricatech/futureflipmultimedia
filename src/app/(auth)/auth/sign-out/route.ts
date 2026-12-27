import { type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  const host = request.headers.get("host")?.toLowerCase();
  // Private pages use no-referrer, so a native form POST can have Origin: null.
  // Only trust a suppressed origin with browser-provided same-origin evidence.
  const suppressed = origin === null || origin === "null";
  const protocol = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host ?? "")
    ? request.nextUrl.protocol
    : "https:";
  const allowed = suppressed
    ? site === "same-origin"
    : z.string().url().safeParse(origin).success &&
      origin === `${protocol}//${host}`;
  if (!host || !allowed || (site !== null && site !== "same-origin")) {
    return new Response(null, { status: 403 });
  }
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  return new Response(null, { status: 303, headers: { Location: "/login" } });
}
