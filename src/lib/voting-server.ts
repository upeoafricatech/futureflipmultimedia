import "server-only";
import { activitySchema, type VoteRecord } from "./vote-activity";
import { createClient as memberClient } from "./supabase/server";
import { cache } from "react";
import { connection } from "next/server";
import { createClient, createPublicClient } from "./console-supabase/server";
import { boardSchema, phase } from "./voting";

export const publicRounds = cache(async () => {
  await connection();
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )
    return [];
  const { data, error } = await createPublicClient().rpc("voting_board");
  const result = boardSchema.safeParse(data);
  if (error || !result.success) {
    console.error(
      "Voting unavailable",
      error?.code ?? result.error?.issues[0]?.path,
    );
    return null;
  }
  const order = { Open: 0, Scheduled: 1, Results: 2, Closed: 3, Draft: 4 };
  const now = Date.now();
  return result.data
    .filter((r) => r.published)
    .sort(
      (a, b) =>
        order[phase(a, now)] - order[phase(b, now)] ||
        (phase(a, now) === "Scheduled"
          ? Date.parse(a.opens_at) - Date.parse(b.opens_at)
          : 0),
    );
});

export async function voteRecords(round?: string) {
  const db = await (round ? createClient() : memberClient());
  const rows: VoteRecord[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.rpc("voting_activity", {
      p_round: round,
      p_offset: offset,
    });
    const page = activitySchema.safeParse(data);
    if (error || !page.success) throw Error("Could not load voting history.");
    rows.push(...page.data);
    if (page.data.length < 500) return rows;
  }
}
