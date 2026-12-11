import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ImageHero } from "@/components/public/dance-plus/image-hero";
import { ExternalLink } from "@/components/public/watch/external-link";
import { VideoCard } from "@/components/public/watch/video-card";
import {
  channels,
  dancePlusVideos,
  listenLinks,
  rapRampageVideos,
  watchHeroImage,
  weeklySchedule,
} from "@/components/public/watch/content";

export const metadata: Metadata = {
  title: "Watch",
  description:
    "Watch FutureFlip on Slik TV Channel 37, Epic Radio 99.3 FM, YouTube, Facebook and TikTok. Players load only after you tap.",
  openGraph: {
    images: [{ url: watchHeroImage.src, alt: watchHeroImage.alt }],
  },
};

const goldLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const lineLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function WatchPage() {
  return (
    <>
      <ImageHero
        tone="gold"
        title="Watch"
        description="Slik TV Channel 37, Epic Radio 99.3 FM, YouTube, Facebook and TikTok."
        imageSrc={watchHeroImage.src}
        imageAlt={watchHeroImage.alt}
        actions={
          <>
            <Link href="/watch/live" className={goldLink}>
              Open live player
            </Link>
            <a href="#videos" className={lineLink}>
              Play a video
            </a>
          </>
        }
      />

      <section aria-label="Live status">
        <div className="mx-auto max-w-[var(--content-max)] px-4 md:px-6">
          <Reveal>
            <div className="flex flex-col gap-4 border-y border-paper/10 py-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-display text-3xl text-paper">
                  Not confirmed on air
                </p>
                <p className="mt-2 max-w-xl text-base text-muted">
                  No show has a published broadcast window. The live player
                  stays unloaded until you tap play.
                </p>
              </div>
              <Link href="/watch/live" className={goldLink}>
                Open live player
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2 className="text-4xl text-paper md:text-5xl">Channels</h2>
          <p className="mt-4 max-w-2xl text-base text-muted">
            Rap Rampage and Dance Plus are broadcast on Slik TV and Epic Radio,
            and streamed across YouTube, Facebook and TikTok.
          </p>
        </Reveal>
        <ul className="mt-8 border-t border-paper/10">
          {channels.map((channel, index) => (
            <Reveal key={channel.name} delay={index * 0.04}>
              <li className="flex flex-col gap-4 border-b border-paper/10 py-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-4xl text-paper">{channel.name}</h3>
                  <p className="mt-2 max-w-xl text-base text-muted">
                    {channel.detail}
                  </p>
                </div>
                {channel.href && channel.action ? (
                  <ExternalLink href={channel.href} className={lineLink}>
                    {channel.action}
                  </ExternalLink>
                ) : (
                  <p className="text-base text-muted">
                    Stream link to be announced
                  </p>
                )}
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section
        id="videos"
        className="scroll-mt-24 border-t border-paper/10 bg-studio/50"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="text-4xl text-paper md:text-5xl">Videos</h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              YouTube players load only after you tap play. Until then, this
              page shows a still.
            </p>
          </Reveal>

          <Reveal className="mt-12">
            <h3 className="text-3xl text-paper">Rap Rampage</h3>
          </Reveal>
          <div className="mt-6 grid gap-10 md:grid-cols-2">
            {rapRampageVideos.map((video, index) => (
              <Reveal key={video.id} delay={index * 0.06}>
                <VideoCard
                  title={video.title}
                  kicker={video.kicker}
                  posterSrc={video.posterSrc}
                  embedUrl={video.embedUrl}
                  externalHref={video.externalHref}
                  externalLabel={video.externalLabel}
                />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <h3 className="text-3xl text-paper">Dance Plus</h3>
            {dancePlusVideos.length === 0 ? (
              <div className="mt-6 border border-paper/10 bg-night p-6 md:p-8">
                <p className="font-display text-4xl text-paper">
                  To be announced
                </p>
                <p className="mt-3 max-w-xl text-base text-muted">
                  Performance videos, trailers and rehearsal footage are not
                  published yet.
                </p>
                <Link href="/dance-plus" className={`${lineLink} mt-6`}>
                  Read the Dance Plus plan
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-10 md:grid-cols-2">
                {dancePlusVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    title={video.title}
                    kicker={video.kicker}
                    posterSrc={video.posterSrc}
                    embedUrl={video.embedUrl}
                    externalHref={video.externalHref}
                    externalLabel={video.externalLabel}
                  />
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2 className="text-4xl text-paper md:text-5xl">Listen</h2>
          <p className="mt-4 max-w-2xl text-base text-muted">
            Audiomack opens on their site. No player loads on this page.
          </p>
        </Reveal>
        <ul className="mt-8 border-t border-paper/10">
          {listenLinks.map((item) => (
            <li key={item.href} className="border-b border-paper/10 py-4">
              <ExternalLink
                href={item.href}
                className="inline-flex min-h-12 items-center text-xl font-semibold text-paper hover:text-mic-gold"
              >
                {item.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-paper/10">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="text-4xl text-paper md:text-5xl">Weekly schedule</h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Days and times are to be announced.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {weeklySchedule.map((slot, index) => (
              <Reveal key={slot.show} delay={index * 0.06}>
                <article className="h-full border border-paper/10 p-6 md:p-8">
                  <p className="text-sm text-muted">{slot.when}</p>
                  <h3 className="mt-3 text-4xl text-paper">{slot.show}</h3>
                  <p className="mt-4 text-base text-muted">{slot.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
