import "server-only";
import { getStaff } from "@/lib/cms";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createClient as consoleClient } from "@/lib/console-supabase/server";
import { notFound } from "next/navigation";
import { z } from "zod";
export async function access(staff: boolean, path: string) {
  if (staff) {
    const user = await getStaff();
    if (!user || !["owner", "editor"].includes(user.role)) notFound();
    return consoleClient();
  }
  await requireUser("/dashboard/" + path);
  return createClient();
}
export const awardSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  title: z.string(),
  earned: z.string(),
  issued: z.string().nullable(),
  revoked: z.string().nullable(),
  code: z.uuid().nullable(),
});
const awards = z.array(awardSchema);
export async function readAwards() {
  const db = await access(false, "certificates");
  const { data } = await db.rpc("completion_awards", { p_staff: false });
  return awards.safeParse(data).data;
}
