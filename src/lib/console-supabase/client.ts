"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import {
  CONSOLE_AUTH_COOKIE,
  readBrowserCookies,
  writeBrowserCookies,
} from "@/lib/console-supabase/remember";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | undefined;

export function createClient() {
  return (browserClient ??= createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      isSingleton: false,
      cookieOptions: { name: CONSOLE_AUTH_COOKIE },
      cookies: {
        getAll() {
          return readBrowserCookies();
        },
        setAll(cookies) {
          writeBrowserCookies(cookies);
        },
      },
    },
  ));
}
