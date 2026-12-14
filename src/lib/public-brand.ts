import "server-only";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { PUBLIC_TAG } from "@/lib/public-cache";
import { brandAssets } from "@/lib/brand";

// Read only published asset paths. The settings table itself stays restricted.
const loadBrand = unstable_cache(
  async () => {
    const { data, error } = await createAdminClient()
      .from("console_settings")
      .select("logo_path, icon_path")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    return brandAssets(data?.logo_path, data?.icon_path);
  },
  ["platform-brand-v1"],
  { tags: [PUBLIC_TAG], revalidate: 3600 },
);

export async function getPublicBrand() {
  if (!process.env.SUPABASE_SECRET_KEY) return brandAssets();
  try {
    return await loadBrand();
  } catch {
    return brandAssets();
  }
}
