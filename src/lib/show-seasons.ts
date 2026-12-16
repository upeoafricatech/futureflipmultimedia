import { schemas, slugSchema } from "@/lib/shows/schema";
export function showSeasons(
  rows: { slug: string; draft: unknown; published: unknown }[],
) {
  return rows.flatMap((row) => {
    const slug = slugSchema.parse(row.slug);
    function list(raw: unknown) {
      const doc = schemas[slug].parse(raw);
      return "schedule" in doc ? doc.schedule.seasons : doc.winners.seasons;
    }
    const live = list(row.published);
    return list(row.draft ?? row.published).flatMap((season) =>
      season.seasonId
        ? [
            {
              slug,
              id: season.seasonId,
              label: season.label,
              live: live.some((s) => s.seasonId === season.seasonId),
            },
          ]
        : [],
    );
  });
}
