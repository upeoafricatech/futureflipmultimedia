import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { parseVideoUrl } from "@/components/admin/studio/video";
import { createPublicClient } from "./console-supabase/server";
import { channelUploads, lineup, type ChannelVideo } from "./youtube-channel";

export const watchChannel = cache(async () => {
  await connection();
  const db =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      ? createPublicClient()
      : null;
  const [feed, spots, library] = await Promise.all([
    channelUploads(),
    db?.from("youtube_slots").select("*"),
    db
      ?.from("videos")
      .select("title,url")
      .eq("provider", "youtube")
      .is("deleted_at", null)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(12),
  ]);
  function slot(name: string) {
    const v = spots?.data?.find((s) => s.slot === name);
    return v ? { id: v.video_id, title: v.title, endsAt: v.ends_at } : null;
  }
  const live = slot("live"),
    featured = slot("featured");
  const curated = (library?.data ?? []).flatMap((v) => {
    const parsed = parseVideoUrl(v.url);
    return parsed?.provider === "youtube" && parsed.id.length === 11
      ? [{ id: parsed.id, title: v.title }]
      : [];
  });
  const priority: ChannelVideo[] = [
    ...(live ? [live] : []),
    ...(featured ? [featured] : []),
  ];
  return {
    live,
    featured,
    feed,
    priority,
    videos: lineup(priority, curated.slice(0, 3), feed.items, curated),
    error: !db || !!spots?.error || !!library?.error,
  };
});
