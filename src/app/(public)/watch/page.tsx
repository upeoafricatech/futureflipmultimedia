import { EventSchedule } from "@/components/public/event-schedule";
import { Radio } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChannelStage } from "@/components/public/rap-rampage/channel-stage";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { watchChannel } from "@/lib/youtube-server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/watch" },
  title: "Watch",
  description:
    "Watch the latest Rap Rampage videos from FutureFlip Multimedia.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/nav-atmosphere.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

export default async function WatchPage({
  searchParams,
}: {
  searchParams: Promise<{ video?: string }>;
}) {
  const { videos, live } = await watchChannel();
  const { video } = await searchParams;
  const selected = videos.find((v) => v.id === video);
  const playlist = selected
    ? [selected, ...videos.filter((v) => v !== selected)]
    : videos;

  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_12%_0%,rgba(149,59,255,0.18),transparent_55%)]"
      />

      <section
        aria-labelledby="watch-heading"
        className="relative mx-auto max-w-[var(--content-max)] px-4 pt-8 pb-14 md:px-6 md:pt-14 md:pb-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h1 id="watch-heading" className={pageTitleClass}>
            Watch
          </h1>
          <Link
            href="/watch/live"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-paper/25 px-3 text-sm text-paper hover:bg-paper/5"
          >
            <Radio aria-hidden className="size-4" />
            {live ? "Watch live" : "Live player"}
          </Link>
        </div>
        <p className={cn("mt-2 max-w-xl", bodyLeadClass)}>
          {live
            ? "Live on YouTube · " + live.title
            : "The latest videos from Rap Rampage."}
        </p>
        <ChannelStage
          key={selected?.id}
          videos={playlist}
          eager
          className="mt-6 md:mt-8"
        />
      </section>
      <EventSchedule compact />
    </div>
  );
}
