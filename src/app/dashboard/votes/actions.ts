"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { formVerified } from "@/lib/turnstile";
import { memberForm } from "@/lib/verified-forms";
import { ballotInput } from "@/lib/voting";
export async function submitVote(input: unknown, token?: string) {
  const user = await requireUser("/dashboard/votes");
  const parsed = ballotInput.safeParse(input);
  if (!parsed.success) return "Check your selection and payment details.";
  if (!(await formVerified(token, "vote")))
    return "Complete the security check and try again.";
  const { error } = await memberForm(user.sub, "cast_vote", parsed.data);
  if (error)
    return error.code === "P0001"
      ? error.message
      : "Could not confirm the vote. Refresh to check its status.";
  revalidatePath("/dashboard/votes");
  revalidatePath("/console/voting");
  return "";
}
