"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

import { memberForm } from "@/lib/verified-forms";
import { ballotInput } from "@/lib/voting";
export async function submitVote(input: unknown) {
  const user = await requireUser("/dashboard/votes");
  const parsed = ballotInput.safeParse(input);
  if (!parsed.success) return "Check your selection and payment details.";
  const { error } = await memberForm(user.sub, "cast_vote", parsed.data);
  if (error)
    return error.code === "P0001"
      ? error.message
      : "Could not confirm the vote. Refresh to check its status.";
  revalidatePath("/dashboard/votes");
  revalidatePath("/console/voting");
  return "";
}
