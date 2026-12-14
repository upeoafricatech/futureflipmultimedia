import "server-only";
import { contestantSchema } from "@/lib/programmes";
import { cache } from "react";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/console-supabase/server";
import { defaults } from "./defaults";
import { schemas, type ShowSlug } from "./schema";

export const publishedShow = cache(
  async <S extends ShowSlug>(slug: S): Promise<(typeof defaults)[S]> => {
    await connection();
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ) {
      const { data, error } = await createPublicClient().rpc("published_show", {
        show_slug: slug,
      });
      const result = schemas[slug].safeParse(data);
      if (result.success) return result.data as (typeof defaults)[S];
      console.error(
        "Could not load show",
        slug,
        error?.code ?? result.error.issues[0]?.path,
      );
    }
    return defaults[slug];
  },
);
export async function showMetadata(slug: ShowSlug) {
  const { hero } = await publishedShow(slug);
  return {
    alternates: { canonical: "/" + slug },
    title: hero.title,
    description: hero.seoDescription,
    openGraph: {
      title: hero.title,
      description: hero.seoDescription,
      images: [{ url: hero.imageSrc, alt: hero.imageAlt }],
    },
  };
}

export async function publicRoster(slug: ShowSlug) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )
    return [];
  const { data, error } = await createPublicClient()
    .from("contestants")
    .select("*")
    .eq("show_slug", slug)
    .eq("published", true)
    .eq("consent", true)
    .order("sort_order")
    .order("stage_name");
  if (error) {
    console.error("Roster unavailable", error.code);
    return null;
  }
  return (data ?? []).flatMap((c) =>
    contestantSchema.safeParse(c).success
      ? [
          {
            slug: c.id,
            seasonId: c.season_id,
            stageName: c.stage_name,
            photoSrc: c.photo_src,
            photoAlt: c.photo_alt,
            bio: c.bio,
            actType: c.act_type,
            videoUrl: c.video_url,
          },
        ]
      : [],
  );
}
