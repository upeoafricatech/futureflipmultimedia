"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { revokeLiveAccess } from "@/lib/live-revoke";
import { createClient } from "@/lib/console-supabase/server";

const changeSchema = z.object({
  member: z.uuid(),
  change: z.enum(["member_role", "member_suspension"]),
  enabled: z.boolean(),
});

export async function changeMemberAccess(input: z.infer<typeof changeSchema>) {
  if ((await getStaff())?.role !== "owner") return "Owner access is required.";

  const parsed = changeSchema.safeParse(input);
  if (!parsed.success) return "This member change is invalid.";

  const { member, change, enabled } = parsed.data;
  const db = await createClient();
  const { error } = await db.rpc("manage_member_access", {
    p_member: member,
    p_change: change,
    p_enabled: enabled,
  });
  if (error)
    return "Could not save this change. Refresh the list and try again.";

  if (change === "member_suspension" && enabled)
    await revokeLiveAccess({ member });
  revalidatePath("/console/members");
  revalidatePath("/console/audit");
  return null;
}
