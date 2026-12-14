import { eventInbox } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Inbox } from "./inbox";

export const metadata = { title: "Notifications" };
const path = "/dashboard/notifications";

async function markRead(id: string, version: string) {
  "use server";
  const user = await requireUser(path);
  const result = z
    .object({ id: z.uuid(), version: z.iso.datetime({ offset: true }) })
    .safeParse({ id, version });
  if (!result.success) return false;
  const db = await createClient();
  const { error } = await db.from("event_reads").upsert({
    member_id: user.sub,
    event_id: result.data.id,
    version: result.data.version,
  });
  if (error) return false;
  revalidatePath("/dashboard", "layout");
  return true;
}

export default async function Notifications() {
  const user = await requireUser(path);
  const events = await eventInbox(user.sub).catch(() => null);
  return <Inbox events={events} markRead={markRead} />;
}
