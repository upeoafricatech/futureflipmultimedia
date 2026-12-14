"use server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { watchChannel } from "@/lib/youtube-server";
import { youtubeId } from "@/lib/member-media";

export async function saveVideo(id: string, save: boolean) {
  const user = await requireUser("/dashboard/watch");
  if (
    !z.object({ id: youtubeId, save: z.boolean() }).safeParse({ id, save })
      .success
  )
    return false;
  if (save && !(await watchChannel()).videos.some((v) => v.id === id))
    return false;
  const db = await createClient();
  const table = db.from("member_media");
  const key = "youtube:" + id;
  const { error } = save
    ? await table.upsert(
        { member_id: user.sub, media_key: key, saved: true },
        { onConflict: "member_id,media_key" },
      )
    : await table.delete().eq("member_id", user.sub).eq("media_key", key);
  if (error) return false;
  revalidatePath("/dashboard/watch");
  revalidatePath("/dashboard/library");
  return true;
}
