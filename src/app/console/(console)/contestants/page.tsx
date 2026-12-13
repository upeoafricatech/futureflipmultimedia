import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { Roster } from "./roster";
import { schemas, slugSchema } from "@/lib/shows/schema";

export default async function ContestantsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; season?: string }>;
}) {
  const { edit, season } = await searchParams;
  const db = await createClient();
  const [pages, roster] = await Promise.all([
    db.from("show_pages").select("slug,draft,published"),
    db.from("contestants").select("*").order("sort_order").order("stage_name"),
  ]);
  const seasons = (pages.data ?? []).flatMap((row) => {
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
  return (
    <AdminPage
      title="Contestants"
      hint="Manage the public lineup for each season."
      action={
        <AdminBtn href="/console/shows" variant="ghost">
          Manage seasons
        </AdminBtn>
      }
    >
      {pages.error || roster.error ? (
        <p role="alert">Could not load the roster. Reload to try again.</p>
      ) : seasons.length ? (
        <Roster
          key={edit ?? season}
          initialSeason={seasons.find((s) => s.id === season)}
          selected={edit}
          seasons={seasons}
          contestants={roster.data ?? []}
        />
      ) : (
        <p>Only owners and editors can manage contestants.</p>
      )}
    </AdminPage>
  );
}
