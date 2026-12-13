import { it, expect } from "vitest";
import { lineup, parseUploads } from "./youtube-channel";
import { parseVideoUrl } from "@/components/admin/studio/video";

it("reads titles and skips invalid IDs in channel order", () => {
  expect(
    parseUploads(
      "<entry><yt:videoId>JliTptW6Sl0</yt:videoId><title>Rap &amp; dance</title></entry><entry><yt:videoId>bad</yt:videoId><title>Skip</title></entry>",
    ),
  ).toEqual([{ id: "JliTptW6Sl0", title: "Rap & dance" }]);
});
it("keeps a featured upload at the front only once", () => {
  const v = { id: "p2S98wf2ZYE", title: "Featured" };
  expect(lineup([v], [{ ...v, title: "Original" }])).toEqual([v]);
});
it("accepts direct YouTube live links and ignores channel pages", () => {
  expect(
    parseVideoUrl("https://youtube.com/live/p2S98wf2ZYE?si=test")?.id,
  ).toBe("p2S98wf2ZYE");
  expect(parseVideoUrl("https://youtube.com/@channel/live")).toBeNull();
});
