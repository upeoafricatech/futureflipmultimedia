"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { parseVideoUrl } from "@/components/admin/studio/video";

const slot = z.enum(["live", "featured"]);
const input = z.union([
  z
    .object({
      remove: z.literal(true),
      slot,
      id: z.string().regex(/^[\w-]{11}$/),
    })
    .strict(),
  z
    .object({
      slot,
      title: z.string().trim().min(1).max(200),
      url: z.string().trim().max(1000),
      minutes: z.number().int().min(1).max(720),
    })
    .strict(),
]);
export async function setBroadcast(raw: unknown) {
  const staff = await getStaff();
  if (!staff || !["editor", "owner"].includes(staff.role))
    return "Editor access required.";
  const parsed = input.safeParse(raw);
  if (!parsed.success) return "Check the title, YouTube link and duration.";
  const v = parsed.data;
  const db = await createClient();
  if ("remove" in v) {
    const { error, data } = await db
      .from("youtube_slots")
      .delete()
      .eq("slot", v.slot)
      .eq("video_id", v.id)
      .select("slot");
    if (error || !data.length)
      return "The selection changed. Refresh and try again.";
  } else {
    const video = parseVideoUrl(v.url);
    if (video?.provider !== "youtube" || video.id.length !== 11)
      return "Paste a YouTube video or live link, not a channel address.";
    const { error } = await db
      .from("youtube_slots")
      .upsert({
        slot: v.slot,
        title: v.title,
        video_id: video.id,
        ends_at:
          v.slot === "live"
            ? new Date(Date.now() + v.minutes * 60000).toISOString()
            : null,
      });
    if (error) return "Unable to update Watch. Reload and try again.";
  }
  for (const path of [
    "/",
    "/watch",
    "/watch/live",
    "/rap-rampage",
    "/console/broadcasts",
  ])
    revalidatePath(path);
  return "";
}
