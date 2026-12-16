import { getStaff } from "@/lib/cms";
import { voteRecords } from "@/lib/voting-server";
import { canReview } from "../payments/data";
import { z } from "zod";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { boardSchema } from "@/lib/voting";
import { schemas, slugSchema } from "@/lib/shows/schema";
import { Voting } from "./voting";
export default async function VotingPage({
  searchParams,
}: {
  searchParams: Promise<{ round?: string }>;
}) {
  const db = await createClient();
  const [permission, board, pages, people, payments] = await Promise.all([
    db.rpc("can_edit"),
    db.rpc("voting_board"),
    db.from("show_pages").select("slug,draft,published"),
    db
      .from("contestants")
      .select("id,stage_name,act_type,photo_src,show_slug,season_id")
      .eq("published", true)
      .eq("consent", true)
      .order("stage_name"),
    db
      .from("votes")
      .select("id,created_at,reference,method,round_id,contestant_id")
      .eq("status", "pending")
      .order("created_at"),
  ]);
  const seasons = (pages.data ?? []).flatMap((row) => {
    const slug = slugSchema.parse(row.slug);
    function list(raw: unknown) {
      const doc = schemas[slug].parse(raw);
      return "schedule" in doc ? doc.schedule.seasons : doc.winners.seasons;
    }
    const live = list(row.published);
    return list(row.draft ?? row.published).flatMap((s) =>
      s.seasonId
        ? [
            {
              slug,
              id: s.seasonId,
              label: s.label,
              live: live.some((l) => l.seasonId === s.seasonId),
            },
          ]
        : [],
    );
  });
  const rounds = boardSchema.safeParse(board.data);
  const selected = z.uuid().safeParse((await searchParams).round).data;
  return (
    <AdminPage
      title="Voting & results"
      hint="Schedule a ballot, verify payments and release the final count."
      action={
        <AdminBtn href="/console/contestants" variant="ghost">
          Manage contestants
        </AdminBtn>
      }
    >
      {!permission.data ? (
        <p>Editor access required.</p>
      ) : !rounds.success || pages.error || people.error || payments.error ? (
        <p role="alert">Unable to load voting data. Reload to try again.</p>
      ) : (
        <Voting
          initial={selected}
          owner={(await getStaff())?.role === "owner"}
          records={
            selected ? await voteRecords(selected).catch(() => null) : null
          }
          reviewer={await canReview()}
          rounds={rounds.data}
          seasons={seasons}
          people={people.data}
          payments={payments.data}
        />
      )}
    </AdminPage>
  );
}
