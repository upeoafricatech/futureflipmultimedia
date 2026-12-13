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

export function parseUploads(xml: string) {
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(
    (match) => {
      const block = match[1] ?? "";
      const id = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
      const title = readTitle(block);
      if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id) || !title) return [];
      return [{ id, title }];
    },
  );
  return videos.slice(0, 12);
}
export function lineup(...groups: ChannelVideo[][]) {
  const seen = new Set<string>();
  return groups.flat().filter((v) => {
    if (seen.has(v.id)) return false;
    seen.add(v.id);
    return true;
  });
}
export async function channelUploads() {
  try {
    const response = await fetch(
      "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) },
    );
    if (response.ok) {
      const items = parseUploads(await response.text());
      if (items.length) return { items, fallback: false };
    }
  } catch {
    /* Keep previously selected clips available when YouTube is unreachable. */
  }
  return { items: fallback, fallback: true };
}
