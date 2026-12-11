import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ImageHero } from "@/components/public/dance-plus/image-hero";
import { livePlayer, watchHeroImage } from "@/components/public/watch/content";
import { VideoCard } from "@/components/public/watch/video-card";

export const metadata: Metadata = {
  title: "Live",
  description:
    "The FutureFlip live player. Nothing is confirmed on air. The YouTube player loads only after you tap play.",
  openGraph: {
    images: [{ url: watchHeroImage.src, alt: watchHeroImage.alt }],
  },
};

const goldLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const lineLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function WatchLivePage() {
  return (
    <>
      <ImageHero
        tone="gold"
        title="Not confirmed on air"
        description="No broadcast window is published. Play loads the Rap Rampage YouTube live player, and only after you tap."
        imageSrc={watchHeroImage.src}
        imageAlt={watchHeroImage.alt}
        actions={
          <>
            <a href="#player" className={goldLink}>
              Go to the player
            </a>
            <Link href="/watch" className={lineLink}>
              Browse videos
            </Link>
          </>
        }
      />

      <section
        id="player"
        className="scroll-mt-24 mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-7">
            <VideoCard
              title={livePlayer.title}
              kicker={livePlayer.kicker}
              posterSrc={livePlayer.posterSrc}
              embedUrl={livePlayer.embedUrl}
              externalHref={livePlayer.externalHref}
              externalLabel={livePlayer.externalLabel}
            />
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <h2 className="text-4xl text-paper">The player waits for a tap.</h2>
            <div className="mt-5 space-y-4 text-base text-muted">
              <p>
                FutureFlip has not confirmed a show on air. This page does not
                mark a broadcast as live.
              </p>
              <p>
                Play YouTube live opens the Rap Rampage channel live slot. If
                the channel is offline, YouTube shows that inside the player.
              </p>
              <p>Close player removes it from the page.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/watch" className={goldLink}>
                Back to Watch
              </Link>
              <Link href="/dance-plus" className={lineLink}>
                Dance Plus
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
