import { type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const origin = z.string().url().safeParse(request.headers.get("origin"));
  if (!origin.success || new URL(origin.data).host !== request.headers.get("host")) {
    return new Response(null, { status: 403 });
  }
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  return new Response(null, { status: 303, headers: { Location: "/login" } });
}
