import { filterRecords } from "@/lib/vote-activity";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { voteRecords } from "@/lib/voting-server";
import { boardSchema } from "@/lib/voting";
export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff || !["owner", "editor"].includes(staff.role))
    return new Response(null, { status: 403 });
  const id = z.uuid().safeParse(new URL(request.url).searchParams.get("round"));
  if (!id.success) return new Response(null, { status: 400 });
  const db = await createClient();
  const { data } = await db.rpc("voting_board");
  const round = boardSchema.parse(data).find((r) => r.id === id.data);
  if (!round) return new Response(null, { status: 404 });
  const votes = filterRecords(
    await voteRecords(id.data),
    new URL(request.url).searchParams,
  );
  const rows = [
    [
      "Vote ID",
      "Voter type",
      "Receipt",
      "Submitted (UTC)",
      "Contestant",
      "Status",
      "Fee",
      "Currency",
    ],
    ...votes.map((v) => [
      v.id,
      v.guest ? "Guest" : "Member",
      v.code ?? "",
      v.created_at,
      v.artist,
      v.status,
      String(round.fee),
      round.currency,
    ]),
  ];
  const csv = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            (/^\s*[=+@-]/.test(v) ? "'" : "") +
            v.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Disposition": "attachment; filename=votes-" + id.data + ".csv",
    },
  });
}
