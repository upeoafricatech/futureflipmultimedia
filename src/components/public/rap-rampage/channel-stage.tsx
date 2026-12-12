"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import type { ChannelVideo } from "@/lib/youtube-channel";
import { cn } from "@/lib/utils";

export function ChannelStage({
  videos,
  className,
}: {
  videos: ChannelVideo[];
  className?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const current = videos.find((video) => video.id === activeId) ?? videos[0];

  if (!current) return null;

  const playing = activeId !== null;

  return (
    <div
      className={cn(
        "mt-10 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="relative aspect-video overflow-hidden rounded-[20px] bg-stage">
          {playing ? (
            <iframe
              key={current.id}
              title={current.title}
              src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setActiveId(current.id)}
              className="group absolute inset-0"
            >
              <Image
                src={`https://i.ytimg.com/vi/${current.id}/hqdefault.jpg`}
                alt=""
                fill
                sizes="(min-width: 1024px) 70vw, 100vw"
                className="object-cover"
              />
              <span className="absolute inset-0 bg-night/25 transition-colors group-hover:bg-night/10" />
              <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-pl-purple text-paper shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-transform group-hover:scale-105">
                <Play className="size-7 fill-current" aria-hidden />
                <span className="sr-only">Play {current.title}</span>
              </span>
            </button>
          )}
        </div>
        <p className="mt-4 text-lg font-medium text-paper">{current.title}</p>
      </div>

      <div className="relative min-h-0">
        <ul
          aria-label="More from the channel"
          className="flex gap-3 overflow-x-auto pb-1 lg:absolute lg:inset-0 lg:flex-col lg:gap-2 lg:overflow-x-hidden lg:overflow-y-auto lg:pr-1"
        >
          {videos.map((video) => {
            const selected = video.id === current.id;
            return (
              <li key={video.id} className="w-64 shrink-0 lg:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveId(video.id)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "flex w-full gap-3 rounded-xl p-2 text-left transition-colors",
                    selected ? "bg-paper/10" : "hover:bg-paper/5",
                  )}
                >
                  <span className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md bg-stage">
                    <Image
                      src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </span>
                  <span className="line-clamp-3 min-w-0 text-sm leading-snug text-paper">
                    {video.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
