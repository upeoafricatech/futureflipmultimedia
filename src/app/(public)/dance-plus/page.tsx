import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import {
  dancePlusImpacts,
  dancePlusStages,
  heroImage,
  prizeAmount,
} from "@/components/public/dance-plus/content";
import { ImageHero } from "@/components/public/dance-plus/image-hero";
import { DancePlusTimeline } from "@/components/public/dance-plus/timeline";
import { MediaSlot } from "@/components/public/media-slot";
import { ExternalLink } from "@/components/public/watch/external-link";
import { watchLinks } from "@/components/public/watch/content";

export const metadata: Metadata = {
  title: "Dance Plus",
  description:
    "Dance Plus is a dance reality competition from FutureFlip Multimedia. Winning prize Le 30,000. The 2026-2027 season runs from October to Awards Night in February.",
  openGraph: {
    images: [{ url: heroImage.src, alt: heroImage.alt }],
  },
};

const goldLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const lineLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-dance-violet hover:text-dance-violet";

const facts = [
  { href: "#prize", label: "Winning prize", value: prizeAmount },
  { href: "#timeline", label: "Planning begins", value: "Oct 2026" },
  { href: "#timeline", label: "Awards Night", value: "February" },
  { href: "#reach", label: "Reach", value: "To be announced" },
] as const;

const reach = [
  { name: "YouTube", href: watchLinks.youtubeChannel, action: "Open YouTube" },
  { name: "Facebook", href: watchLinks.facebook, action: "Open Facebook" },
  { name: "TikTok", href: watchLinks.tiktok, action: "Open TikTok" },
  { name: "Slik TV" },
  { name: "Epic Radio" },
] as const;

export default function DancePlusPage() {
  return (
    <>
      <ImageHero
        title="Dance Plus"
        description="A dance reality competition to discover, develop and showcase dance talent across Sierra Leone."
        imageSrc={heroImage.src}
        imageAlt={heroImage.alt}
        actions={
          <>
            <Link href="/watch" className={goldLink}>
              Watch the show
            </Link>
            <Link href="/dance-plus/contestants" className={lineLink}>
              See contestants
            </Link>
          </>
        }
      />

      <section aria-label="Dance Plus facts">
        <div className="mx-auto max-w-[var(--content-max)] px-4 md:px-6">
          <Reveal>
            <dl className="grid gap-x-8 border-y border-paper/10 py-6 sm:grid-cols-2 lg:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label} className="py-2">
                  <dt className="text-sm text-muted">{fact.label}</dt>
                  <dd className="mt-1">
                    <a
                      href={fact.href}
                      className="inline-flex min-h-11 items-center font-display text-3xl tracking-tight text-paper transition-colors hover:text-dance-violet"
                    >
                      {fact.value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <div className="grid items-stretch gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <h2 className="max-w-xl text-4xl text-paper md:text-5xl">
              Discover, develop and showcase dance talent
            </h2>
            <div className="mt-6 max-w-xl space-y-4 text-base text-muted">
              <p>
                Dance Plus is a dance reality competition designed to discover,
                develop and showcase dance talent in Sierra Leone. Presented by
                FutureFlip Multimedia and Rap Rampage, it gives young people a
                structured, positive platform to show their creativity,
                teamwork, discipline and performance skills.
              </p>
              <p>
                It is entertainment with a purpose: a show that celebrates
                talent while supporting youth development and positive community
                engagement.
              </p>
            </div>
          </Reveal>
          <Reveal className="md:col-span-5" delay={0.08}>
            <MediaSlot
              src={heroImage.src}
              alt=""
              lottieSrc={null}
              sizes="(min-width: 768px) 40vw, 100vw"
              className="min-h-80"
            >
              <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-night via-night/85 to-transparent px-6 pt-16 pb-6 text-base text-paper">
                Stage photography to be announced
              </p>
            </MediaSlot>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-paper/10 bg-studio/50">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="max-w-2xl text-4xl text-paper md:text-5xl">
              From the first audition to the final performance.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Dance Plus is built to open doors for dancers and for the creative
              community around them.
            </p>
          </Reveal>
          <ol className="mt-10 border-t border-paper/10">
            {dancePlusImpacts.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <li className="grid gap-2 border-b border-paper/10 py-6 md:grid-cols-12 md:items-baseline md:gap-6">
                  <p className="font-display text-2xl text-dance-violet md:col-span-1">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="text-3xl text-paper md:col-span-4">
                    {item.title}
                  </h3>
                  <p className="text-base text-muted md:col-span-7">
                    {item.detail}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="prize" className="scroll-mt-24">
        <div className="mx-auto grid max-w-[var(--content-max)] gap-8 px-4 py-16 md:grid-cols-12 md:items-end md:px-6 md:py-24">
          <Reveal className="md:col-span-5">
            <p className="text-sm font-medium text-dance-violet">
              Winning prize
            </p>
            <p className="mt-3 font-display text-6xl leading-none text-mic-gold md:text-7xl">
              {prizeAmount}
            </p>
          </Reveal>
          <Reveal className="md:col-span-7" delay={0.08}>
            <p className="max-w-xl text-xl text-paper">
              The winner of Dance Plus receives {prizeAmount}, a reward for the
              creativity, discipline and teamwork shown throughout the
              competition, along with the public exposure that comes from
              performing on a show with this reach.
            </p>
          </Reveal>
        </div>
      </section>

      <section id="timeline" className="scroll-mt-24 border-t border-paper/10">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="max-w-2xl text-4xl text-paper md:text-5xl">
              October 2026 to Awards Night
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Dance Plus is planned for the 2026 and 2027 season, running from
              preparation in October through to Awards Night in February. Stage
              dates are to be announced.
            </p>
          </Reveal>
          <Reveal className="mt-10" delay={0.08}>
            <DancePlusTimeline stages={dancePlusStages} />
          </Reveal>
        </div>
      </section>

      <section
        id="reach"
        className="scroll-mt-24 border-t border-paper/10 bg-studio/50"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="max-w-2xl text-4xl text-paper md:text-5xl">
              On television, radio and social.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              We will produce audition announcements, contestant profiles and
              rehearsal footage, trailers and performance highlights, interviews
              and result announcements, and the full competition. Dance Plus is
              broadcast on Slik TV Channel 37 and Epic Radio 99.3 FM, and shared
              across YouTube, Facebook and TikTok.
            </p>
            <p className="mt-4 text-base text-paper">
              Reach figures: to be announced.
            </p>
          </Reveal>
          <ul className="mt-10 border-t border-paper/10">
            {reach.map((item, index) => (
              <Reveal key={item.name} delay={index * 0.04}>
                <li className="flex flex-col gap-3 border-b border-paper/10 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-3xl text-paper">{item.name}</h3>
                    <p className="mt-1 text-base text-muted">
                      Reach to be announced
                    </p>
                  </div>
                  {"href" in item ? (
                    <ExternalLink href={item.href} className={lineLink}>
                      {item.action}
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
        </div>
      </section>

      <section className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2 className="max-w-xl text-4xl text-paper md:text-5xl">
            Names to be announced.
          </h2>
          <p className="mt-4 max-w-xl text-base text-muted">
            No dancers or teams are published yet. Profiles appear only after
            they are published and consent is recorded.
          </p>
          <Link href="/dance-plus/contestants" className={`${lineLink} mt-8`}>
            See contestants
          </Link>
        </Reveal>
      </section>

      <section className="border-t border-paper/10">
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-4 py-16 md:flex-row md:items-end md:justify-between md:px-6 md:py-24">
          <Reveal>
            <h2 className="max-w-xl text-4xl text-paper md:text-5xl">
              Be part of Dance Plus.
            </h2>
            <p className="mt-4 max-w-xl text-base text-muted">
              Follow the journey from audition to Awards Night and watch the
              next generation of Sierra Leonean dancers take the stage.
            </p>
            <a
              href="tel:+23279045109"
              className="mt-4 inline-flex min-h-11 items-center text-base font-semibold text-paper hover:text-mic-gold"
            >
              +232 79 04 51 09
            </a>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className={goldLink}>
                Get in touch
              </Link>
              <Link href="/watch" className={lineLink}>
                Watch the show
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
