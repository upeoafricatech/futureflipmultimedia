"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { MediaSlot } from "@/components/public/media-slot";
import { ExternalLink } from "@/components/public/watch/external-link";

type VideoCardProps = {
  title: string;
  kicker: string;
  posterSrc: string;
  embedUrl: string;
  externalHref: string;
  externalLabel: string;
  /** Reserved for a future Lottie JSON path under /lotties. */
  lottieSrc?: string | null;
};

const lineButton =
  "inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-paper/30 px-4 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export function VideoCard({
  title,
  kicker,
  posterSrc,
  embedUrl,
  externalHref,
  externalLabel,
  lottieSrc = null,
}: VideoCardProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <article className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-[var(--radius-media)] bg-stage">
        {playing ? (
          <div className="relative aspect-video">
            <iframe
              className="absolute inset-0 h-full w-full"
              src={embedUrl}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <MediaSlot
            priority
            src={posterSrc}
            alt=""
            lottieSrc={lottieSrc}
            sizes="(min-width: 896px) 848px, calc(100vw - 32px)"
            className="aspect-video rounded-none"
          >
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="absolute inset-0 z-10 flex items-center justify-center bg-night/40 text-paper transition-colors hover:bg-night/25 focus-visible:outline-offset-[-6px]"
            >
              <span className="mx-3 inline-flex min-h-12 items-center gap-2 rounded-control bg-mic-gold px-4 py-2 text-sm font-semibold text-night sm:text-base">
                <Play aria-hidden className="size-4 fill-current" />
                Play {title}
              </span>
            </button>
          </MediaSlot>
        )}
      </div>
      <div>
        <p className="text-sm text-muted">{kicker}</p>
        <p className="mt-1 font-display text-2xl text-paper wrap-anywhere sm:text-3xl">{title}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {playing ? (
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className={lineButton}
            >
              Close player
            </button>
          ) : null}
          <ExternalLink href={externalHref} className={lineButton}>
            {externalLabel}
          </ExternalLink>
        </div>
      </div>
    </article>
  );
}
