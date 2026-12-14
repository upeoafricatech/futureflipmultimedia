import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import {
  CONSOLE_AUTH_COOKIE,
  isRemembered,
  REMEMBER_COOKIE,
  withRemember,
} from "@/lib/console-supabase/remember";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: { name: CONSOLE_AUTH_COOKIE },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            const remember = isRemembered(
              cookieStore.get(REMEMBER_COOKIE)?.value,
            );
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, withRemember(options, remember)),
            );
          } catch {
            // Called from a Server Component. Proxy will refresh the session.
          }
        },
      },
    },
  );
}

/** Anonymous client with no request cookies, so results are the same for every visitor and safe to cache. */
export function createPublicClient() {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookies: { getAll: () => [], setAll() {} } },
  );
}

/** Service-role client with no request cookies, so it does not force a page to render on every visit. */
export async function createServiceClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return null;
  const session = await createClient();
  const { data: allowed } = await session.rpc("is_staff");
  if (!allowed) return null;

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    key,
    { cookies: { getAll: () => [], setAll() {} } },
  );
}
