import { createAdminClient } from "@/lib/supabase/admin";
import { publicMediaUrl } from "@/lib/constants";
import { company } from "@/lib/content";

// Email clients need a stable, anonymous image URL. Never return the settings row.
export async function GET() {
  const fallback = () =>
    Response.redirect(company.domain + "/icons/futureflip-192.png", 302);
  try {
    const { data } = await createAdminClient()
      .from("console_settings")
      .select("logo_path")
      .eq("id", 1)
      .maybeSingle();
    const source = publicMediaUrl(data?.logo_path);
    if (!source) return fallback();
    const url = new URL(source);
    const bucket = new URL(
      "/storage/v1/object/public/public-media/",
      process.env.NEXT_PUBLIC_SUPABASE_URL,
    );
    if (
      url.origin !== bucket.origin ||
      !url.pathname.startsWith(bucket.pathname) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      return fallback();
    const image = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    const mime = image.headers.get("content-type")?.split(";")[0];
    if (
      !image.ok ||
      !mime ||
      !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mime)
    )
      return fallback();
    return new Response(image.body, {
      headers: {
        "Content-Type": mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  } catch {
    return fallback();
  }
}
