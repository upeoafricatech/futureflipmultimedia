import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getServerEnv, requireSupabasePublicEnv } from "@/lib/env";

export function createAdminClient() {
  const { url } = requireSupabasePublicEnv();
  const secret = getServerEnv().SUPABASE_SECRET_KEY;

  if (!secret) {
    throw new Error("Missing SUPABASE_SECRET_KEY");
  }

  return createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
