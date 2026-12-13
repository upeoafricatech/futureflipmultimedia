import "server-only";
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
export async function voteRecords(round: string) {
  const db = await createClient();
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db
      .from("votes")
      .select("id,round_id,contestant_id,created_at,status")
      .eq("round_id", round)
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 499);
    if (error) throw Error("Could not load vote records.");
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
