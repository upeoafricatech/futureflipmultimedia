import { z } from "zod";
import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { Roster } from "./roster";
import { showSeasons } from "@/lib/show-seasons";

export default async function ContestantsPage({
  searchParams,
}: {
  searchParams: Promise<{
    edit?: string;
    season?: string;
    application?: string;
  }>;
}) {
  const { edit, season, application } = await searchParams;
  const db = await createClient();
  const [pages, roster] = await Promise.all([
    db.from("show_pages").select("slug,draft,published"),
    db.from("contestants").select("*").order("sort_order").order("stage_name"),
  ]);
  const id = z.uuid().safeParse(application).data;
  const entry = id
    ? (
        await db
          .from("audition_entries")
          .select("call_id,stage_name")
          .eq("id", id)
          .eq("status", "selected")
          .maybeSingle()
      ).data
    : null;
  const call = entry
    ? (
        await db
          .from("audition_calls")
          .select("season_id")
          .eq("id", entry.call_id)
          .maybeSingle()
      ).data
    : null;
  const seasons = showSeasons(pages.data ?? []);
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
          key={edit ?? id ?? season}
          applicant={
            call &&
            call.season_id === season &&
            !roster.data?.some(
              (c) =>
                c.season_id === season && c.stage_name === entry?.stage_name,
            )
              ? entry?.stage_name
              : undefined
          }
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
