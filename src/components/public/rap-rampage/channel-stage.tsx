"use client";

import Image from "next/image";
import { ChevronDown, Play } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { ChannelVideo } from "@/lib/youtube-channel";
import { cn } from "@/lib/utils";

export function ChannelStage({
  videos,
  className,
  eager = false,
  library = false,
  videoAction,
}: {
  videos: ChannelVideo[];
  className?: string;
  eager?: boolean;
  library?: boolean;
  videoAction?: (video: ChannelVideo, compact: boolean) => React.ReactNode;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const playlistId = useId();
  const active = videos.find((video) => video.id === activeId);
  const current = active ?? (library ? undefined : videos[0]);
  const heading = library ? "Saved videos" : "More from the channel";

  if (!videos.length) return null;

  const playing = !!active;

  return (
    <div
      className={cn(
        "mt-8 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,28%)] lg:gap-6",
        !current && "lg:grid-cols-1",
        className,
      )}
    >
      {current && (
        <div ref={playerRef} className="min-w-0 scroll-mt-24 lg:scroll-mt-32">
          <div className="relative aspect-video overflow-hidden rounded-media bg-stage">
            {playing ? (
              <iframe
                key={current.id}
                title={current.title}
                src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <button
                type="button"
                onClick={() => setActiveId(current.id)}
                className="group absolute inset-0 focus-visible:outline-offset-[-6px]"
              >
                <Image
                  src={`https://i.ytimg.com/vi/${current.id}/hqdefault.jpg`}
                  loading={eager ? "eager" : "lazy"}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 70vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute inset-0 bg-night/25 transition-colors group-hover:bg-night/10" />
                <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-pill bg-mic-gold text-night shadow-lg transition-transform group-hover:scale-105 sm:size-16">
                  <Play className="size-6 fill-current sm:size-7" aria-hidden />
                  <span className="sr-only">Play {current.title}</span>
                </span>
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 flex-1 basis-48 text-lg font-medium text-paper wrap-anywhere sm:text-xl">
              {current.title}
            </p>
            {videoAction?.(current, false)}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-3 lg:relative lg:min-h-0">
        <div
          className={
            current
              ? "lg:absolute lg:inset-0 lg:flex lg:min-h-0 lg:flex-col lg:gap-3"
              : ""
          }
        >
          <p className="mb-2 text-base font-medium text-paper lg:mb-0">
            {heading}
          </p>
          <ul
            id={playlistId}
            aria-label={heading}
            className={cn(
              "grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 [color-scheme:dark]",
              current &&
                "lg:min-h-0 lg:grid-cols-1 lg:content-start lg:overflow-y-auto lg:p-1",
            )}
          >
            {videos.map((video, index) => {
              const selected = video.id === current?.id;
              return (
                <li
                  key={video.id}
                  className={cn(
                    "min-w-0 flex items-center",
                    !library && index >= 4 && !showAll && "hidden lg:block",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(video.id);
                      requestAnimationFrame(() => {
                        const player = playerRef.current;
                        if (
                          player &&
                          player.getBoundingClientRect().top <
                            Number.parseFloat(
                              getComputedStyle(player).scrollMarginTop,
                            )
                        ) {
                          player.scrollIntoView({ block: "start" });
                        }
                      });
                    }}
                    aria-current={selected ? "true" : undefined}
                    className={cn(
                      "flex h-full min-w-0 flex-1 items-center gap-3 rounded-control border p-2 text-left transition-colors focus-visible:outline-offset-[-3px]",
                      selected
                        ? "border-mic-gold/40 bg-mic-gold/10"
                        : "border-paper/10 bg-studio/55 hover:border-paper/30 hover:bg-studio",
                    )}
                  >
                    <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-md bg-stage xl:w-28">
                      <Image
                        src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 112px, 96px"
                        className="object-cover"
                      />
                    </span>
                    <span className="line-clamp-3 min-w-0 text-sm leading-snug text-paper wrap-anywhere">
                      {video.title}
                    </span>
                  </button>
                  {videoAction?.(video, true)}
                </li>
              );
            })}
          </ul>
        </div>
        {!library && videos.length > 4 ? (
          <button
            type="button"
            aria-controls={playlistId}
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-control border border-paper/25 px-4 text-sm font-medium text-paper hover:bg-paper/5 lg:hidden"
          >
            {showAll ? "Show fewer videos" : `Show all ${videos.length} videos`}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 transition-transform",
                showAll && "rotate-180",
              )}
            />
          </button>
        ) : null}
      </div>
    </div>
  );
}
