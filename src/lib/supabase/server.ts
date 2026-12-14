import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { requireSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/lib/database.types";

export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = requireSupabasePublicEnv();

  const device = (await headers())
    .get("user-agent")
    ?.replace(/[^ -~]/g, "")
    .slice(0, 512);
  return createServerClient<Database>(url, publishableKey, {
    global: device ? { headers: { "User-Agent": device } } : undefined,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component; proxy will refresh sessions.
        }
      },
    },
  });
}
