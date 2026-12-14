"use server";
import { notifyGuest } from "@/lib/guest";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { roundInput } from "@/lib/voting";
const commands = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("save"), args: roundInput }),
  z.object({
    kind: z.literal("manage"),
    args: z.object({
      p_id: z.uuid(),
      p_revision: z.int().positive(),
      p_action: z.enum(["close", "delete", "results"]),
    }),
  }),
  z.object({
    kind: z.literal("review"),
    args: z.object({
      p_id: z.uuid(),
      p_time: z.iso.datetime({ offset: true }),
      p_approve: z.boolean(),
    }),
  }),
]);
export async function updateVoting(raw: unknown) {
  const staff = await getStaff();
  if (!staff || !["owner", "editor"].includes(staff.role))
    return "Editor access required.";
  const input = commands.safeParse(raw);
  if (!input.success) return input.error.issues[0].message;
  const db = await createClient();
  const v = input.data;
  const { error } =
    v.kind === "save"
      ? await db.rpc("save_voting_round", v.args)
      : v.kind === "review"
        ? await db.rpc("review_vote", v.args)
        : await db.rpc("manage_voting_round", v.args);
  if (error)
    return error.code === "P0001"
      ? error.message
      : "The round could not be updated. Reload and try again.";
  if (v.kind === "review") await notifyGuest("vote", v.args.p_id);
  for (const path of [
    "/console/voting",
    "/vote",
    "/dashboard/votes",
    "/rap-rampage",
    "/dance-plus",
    "/",
  ])
    revalidatePath(path);
  return "";
}
