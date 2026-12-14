"use client";
import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Trash2 } from "lucide-react";
import { ChannelStage } from "@/components/public/rap-rampage/channel-stage";
import type { ChannelVideo } from "@/lib/youtube-channel";
import { saveVideo } from "./actions";

export function MemberStage({
  library,
  videos,
  saved,
}: {
  library: boolean;
  videos: ChannelVideo[];
  saved: string[] | null;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  function action(video: ChannelVideo, compact: boolean) {
    if (!saved) return null;
    const added = saved.includes(video.id);
    const Icon = library ? Trash2 : added ? BookmarkCheck : Bookmark;
    const label = added ? "Remove from library" : "Add to library";
    return (
      <button
        type="button"
        aria-label={label + " · " + video.title}
        title={label}
        disabled={pending}
        className={
          "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold disabled:opacity-60 " +
          (compact
            ? "size-11 hover:bg-paper/10 " +
              (added ? "text-mic-gold" : "text-paper")
            : "bg-mic-gold px-4 text-stage")
        }
        onClick={() =>
          start(async () => {
            setError(false);
            try {
              setError(!(await saveVideo(video.id, !added)));
            } catch {
              setError(true);
            }
          })
        }
      >
        <Icon size={18} />
        {!compact && (added && !library ? "Saved" : label)}
      </button>
    );
  }
  return (
    <>
      {error && <p role="alert">Could not update your library. Try again.</p>}
      <ChannelStage
        className="mt-0"
        eager
        videos={videos}
        library={library}
        videoAction={action}
      />
    </>
  );
}
