import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ChannelStage } from "@/components/public/rap-rampage/channel-stage";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { latestRapRampageVideos } from "@/lib/youtube-channel";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Watch",
  description:
    "Watch the shows from FutureFlip. The latest Rap Rampage episode is ready on the large screen, and the rest of the channel sits beside it.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/nav-atmosphere.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

export default async function WatchPage() {
  const videos = await latestRapRampageVideos();

  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_12%_0%,rgba(149,59,255,0.18),transparent_55%)]"
      />

      <section className="relative">
        <div className="mx-auto max-w-[var(--content-max)] px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16">
          <Reveal y={36}>
            <h1 className={cn("max-w-3xl", pageTitleClass)}>Watch</h1>
            <p className={cn("mt-5 max-w-xl", bodyLeadClass)}>
              Watch the shows from FutureFlip. The latest Rap Rampage episode
              is ready on the large screen, and the rest of the channel sits
              beside it.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        aria-label="Rap Rampage videos"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-20">
          <ChannelStage videos={videos} className="mt-0" />
        </div>
      </section>
    </div>
  );
}
