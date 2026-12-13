"use client";
import { useState } from "react";
import { Radio, Pin, ArrowUpRight } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { Thumb } from "@/components/admin/studio/Thumb";
import type { ChannelVideo } from "@/lib/youtube-channel";
import { sessionTime } from "@/lib/programmes";
import { panel, formClass, useMutation } from "../editor-controls";
import { setBroadcast } from "./actions";

type Spot = ChannelVideo & { endsAt: string | null };
function preview(v: ChannelVideo) {
  return (
    <a
      className="flex min-w-0 flex-1 items-center gap-3 hover:underline"
      href={"https://www.youtube.com/watch?v=" + v.id}
      target="_blank"
      rel="noreferrer"
    >
      <Thumb
        src={"https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"}
        className="aspect-video w-20 sm:w-28"
      />
      <span className="text-sm font-medium wrap-anywhere">
        {v.title} <ArrowUpRight aria-hidden className="inline size-4" />
      </span>
    </a>
  );
}
export function Broadcasts({
  feed,
  live,
  featured,
  canEdit,
}: {
  feed: { items: ChannelVideo[]; fallback: boolean };
  live: Spot | null;
  featured: Spot | null;
  canEdit: boolean;
}) {
  const [mode, select] = useState("live");
  const { busy, error, run } = useMutation();
  const [notice, set] = useState("");
  const current = mode === "live" ? live : featured;
  function save(input: unknown, message: string, reset?: () => void) {
    set("");
    run(
      () => setBroadcast(input),
      () => {
        reset?.();
        set(message);
      },
    );
  }
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_1fr]">
        <div className={panel}>
          {(["live", "featured"] as const).map((slot) => {
            const v = slot === "live" ? live : featured;
            const Icon = slot === "live" ? Radio : Pin;
            return (
              <section key={slot} className="space-y-3 p-5">
                <h2 className="flex items-center gap-2 font-semibold">
                  <Icon className="size-5 text-brand-600" />
                  {slot === "live" ? "Live broadcast" : "Featured video"}
                </h2>
                {v ? (
                  <>
                    {preview(v)}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-body">
                      {v.endsAt
                        ? "Listed until " + sessionTime(v.endsAt)
                        : "Pinned ahead of uploads"}
                      {canEdit && (
                        <AdminBtn
                          variant="ghost"
                          disabled={busy}
                          onClick={() =>
                            save(
                              { slot, id: v.id, remove: true },
                              "Watch updated.",
                            )
                          }
                        >
                          {slot === "live" ? "End listing" : "Unpin"}
                        </AdminBtn>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-body">
                    {slot === "live"
                      ? "The live player links to the Rap Rampage channel."
                      : "Watch follows the latest published videos."}
                  </p>
                )}
              </section>
            );
          })}
        </div>
        {canEdit && (
          <form
            className={formClass}
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              save(
                {
                  slot: mode,
                  url: data.get("url"),
                  title: data.get("title"),
                  minutes: Number(data.get("minutes") ?? 60),
                },
                "Watch updated.",
                () => form.reset(),
              );
            }}
          >
            <label className="col-span-full">
              Show on Watch
              <select
                value={mode}
                onChange={(e) => select(e.target.value)}
                className={inputClass}
              >
                <option value="live">Live now</option>
                <option value="featured">Featured video</option>
              </select>
            </label>
            <label className="col-span-full">
              YouTube link
              <input
                className={inputClass}
                name="url"
                required
                placeholder="https://www.youtube.com/live/…"
              />
            </label>
            <label className={mode === "featured" ? "col-span-full" : ""}>
              Title
              <input
                name="title"
                required
                maxLength={200}
                className={inputClass}
              />
            </label>
            {mode === "live" && (
              <label>
                List for (minutes)
                <input
                  name="minutes"
                  type="number"
                  required
                  min="1"
                  max="720"
                  defaultValue="60"
                  className={inputClass}
                />
              </label>
            )}
            {mode === "live" && (
              <p className="col-span-full font-normal text-body">
                Start the public stream on YouTube first. Ending the listing
                only removes the live notice on FutureFlip.
              </p>
            )}
            <AdminBtn
              type="submit"
              className="col-span-full h-11"
              pending={busy}
            >
              {current ? "Replace " : "Publish "}
              {mode === "live" ? "live link" : "featured video"}
            </AdminBtn>
          </form>
        )}
      </div>
      {(notice || error) && (
        <p
          role="status"
          className="sticky top-16 z-10 rounded-lg border border-line bg-white p-3 font-medium"
        >
          {error || notice}
        </p>
      )}
      <div className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-lg font-semibold">
              {feed.fallback ? "Channel highlights" : "Latest from Rap Rampage"}
            </h2>
            <p className="text-sm text-body">
              {feed.fallback
                ? "YouTube is unavailable. Showing saved highlights."
                : "New uploads appear automatically. The feed refreshes every five minutes."}
            </p>
          </div>
          <AdminBtn href="/console/videos" variant="ghost">
            Video library
          </AdminBtn>
        </div>
        {feed.items.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center gap-3 p-4">
            {preview(v)}
            {canEdit && (
              <AdminBtn
                disabled={busy || featured?.id === v.id}
                variant="ghost"
                onClick={() =>
                  save(
                    {
                      slot: "featured",
                      url: "https://youtu.be/" + v.id,
                      title: v.title,
                      minutes: 60,
                    },
                    "Featured video updated.",
                  )
                }
              >
                {featured?.id === v.id
                  ? "Featured"
                  : featured
                    ? "Replace feature"
                    : "Feature"}
              </AdminBtn>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
