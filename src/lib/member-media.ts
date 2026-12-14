import { z } from "zod";
import type { ChannelVideo } from "./youtube-channel";
export const youtubeId = z.string().regex(/^[\w-]{11}$/);

// Videos remain playable after rotating out of the channel feed.
export function savedVideos(
  rows: { media_key: string }[],
  videos: ChannelVideo[],
) {
  const channel = new Map(videos.map((v) => [v.id, v]));
  return rows.flatMap(({ media_key }) => {
    if (!media_key.startsWith("youtube:")) return [];
    const id = media_key.slice(8);
    if (!youtubeId.safeParse(id).success) return [];
    return [channel.get(id) ?? { id, title: "Saved YouTube video" }];
  });
}
