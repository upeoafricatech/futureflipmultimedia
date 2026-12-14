import { it, expect } from "vitest";
import { savedVideos } from "./member-media";
it("shows only valid saved YouTube videos", () => {
  expect(
    savedVideos(
      [
        "vimeo:123",
        "music:123",
        "file:123",
        "youtube:bad",
        "youtube:JliTptW6Sl0?autoplay=1",
      ].map((media_key) => ({ media_key })),
      [],
    ),
  ).toEqual([]);
});
it("preserves save order and retains videos that rotate off the channel", () => {
  const clip = { id: "JliTptW6Sl0", title: "Clip" };
  expect(
    savedVideos(
      [
        { media_key: "youtube:p2S98wf2ZYE" },
        { media_key: "youtube:" + clip.id },
      ],
      [clip],
    ),
  ).toEqual([{ id: "p2S98wf2ZYE", title: "Saved YouTube video" }, clip]);
});
