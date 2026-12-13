import { watchChannel } from "@/lib/youtube-server";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { livePlayer, watchHeroImage } from "@/components/public/watch/content";
import { VideoCard } from "@/components/public/watch/video-card";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/watch/live" },
  title: "Live",
  description:
    "The FutureFlip live player. Watch public broadcasts on YouTube. The YouTube player loads only after you tap play.",
  openGraph: {
    images: [{ url: watchHeroImage.src, alt: watchHeroImage.alt }],
  },
};

export default async function WatchLivePage() {
  const { live } = await watchChannel();
  return (
    <section className="mx-auto max-w-4xl px-4 pt-6 pb-14 md:px-6 md:pt-12 md:pb-20">
      <Link
        href="/watch"
        className="inline-flex min-h-11 items-center gap-2 text-base text-muted hover:text-paper"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Browse videos
      </Link>
      <h1 className={cn("mt-2", pageTitleClass)}>Watch live</h1>
      <p className={cn("mt-2 max-w-xl", bodyLeadClass)}>
        {live
          ? live.title
          : "Check the Rap Rampage channel for the next broadcast."}
      </p>
      <div id="player" className="mt-6 scroll-mt-24 md:mt-8 lg:scroll-mt-32">
        <VideoCard
          {...livePlayer}
          {...(live
            ? {
                title: "live stream",
                kicker: live.title,
                posterSrc:
                  "https://i.ytimg.com/vi/" + live.id + "/hqdefault.jpg",
                embedUrl:
                  "https://www.youtube-nocookie.com/embed/" +
                  live.id +
                  "?autoplay=1&rel=0",
                externalHref: "https://www.youtube.com/watch?v=" + live.id,
                externalLabel: "Watch on YouTube",
              }
            : {})}
        />
      </div>
    </section>
  );
}
