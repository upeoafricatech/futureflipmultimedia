export type ChannelVideo = {
  id: string;
  title: string;
};

const CHANNEL_ID = "UCYjsXDtpT_3sbc4yf3Nv-RA";

const fallback: ChannelVideo[] = [
  {
    id: "JliTptW6Sl0",
    title: "Korvayah x Ray Boy Blu, “Hog Don Born” (official video)",
  },
  {
    id: "p2S98wf2ZYE",
    title: "Rap Rampage ARMY, “All Game Final”",
  },
];

function decodeXml(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function readTitle(block: string) {
  const cdata = block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/);
  if (cdata?.[1]) return decodeXml(cdata[1].trim());
  const plain = block.match(/<title>([^<]+)<\/title>/);
  return plain?.[1] ? decodeXml(plain[1].trim()) : "";
}

/** Latest uploads from the official Rap Rampage channel, newest first. */
export async function latestRapRampageVideos(): Promise<ChannelVideo[]> {
  try {
    const response = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
      { next: { revalidate: 1800 } },
    );
    if (!response.ok) return fallback;
    const xml = await response.text();
    const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(
      (match) => {
        const block = match[1] ?? "";
        const id = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
        const title = readTitle(block);
        if (!id || !title) return [];
        return [{ id, title }];
      },
    );
    return videos.length > 0 ? videos.slice(0, 12) : fallback;
  } catch {
    return fallback;
  }
}
