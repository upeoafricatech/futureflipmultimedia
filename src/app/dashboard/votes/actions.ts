"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/console-supabase/server";
import { ballotInput } from "@/lib/voting";
export async function submitVote(input: unknown) {
  await requireUser("/dashboard/votes");
  const parsed = ballotInput.safeParse(input);
  if (!parsed.success) return "Check your selection and payment details.";
  const db = await createClient();
  const { error } = await db.rpc("cast_vote", parsed.data);
  if (error)
    return error.code === "P0001"
      ? error.message
      : "Could not confirm the vote. Refresh to check its status.";
  revalidatePath("/dashboard/votes");
  revalidatePath("/console/voting");
  return "";
}
