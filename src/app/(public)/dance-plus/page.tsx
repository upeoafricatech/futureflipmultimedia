import type { Metadata } from "next";
import { ArrowUpRight, CalendarDays, UsersRound } from "lucide-react";
import {
  FacebookIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import { Reveal } from "@/components/motion/reveal";
import { ContestantBoard } from "@/components/public/dance-plus/contestant-board";
import {
  dancePlusStages,
  heroImage,
  prizeAmount,
  publishedContestants,
} from "@/components/public/dance-plus/content";
import { DancePlusTimeline } from "@/components/public/dance-plus/timeline";
import { InvolvementCard } from "@/components/public/involvement-card";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { Brush } from "@/components/public/rap-rampage/brush";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";
import { SplitHero } from "@/components/public/split-hero";
import { watchLinks } from "@/components/public/watch/content";
import { bodyLeadClass, sectionTitleClass } from "@/lib/typography";

const description =
  "A dance competition for solo dancers and teams across Sierra Leone, presented by FutureFlip Multimedia and Rap Rampage.";

export const metadata: Metadata = {
  title: "Dance Plus",
  description,
  openGraph: {
    title: "Dance Plus",
    description,
    images: [{ url: heroImage.src, alt: heroImage.alt }],
  },
};

const platforms = [
  { name: "YouTube", href: watchLinks.youtubeChannel, Icon: YouTubeIcon },
  { name: "Facebook", href: watchLinks.facebook, Icon: FacebookIcon },
  { name: "TikTok", href: watchLinks.tiktok, Icon: TikTokIcon },
];

export default function DancePlusPage() {
  return (
    <>
      <SplitHero
        title="Dance Plus"
        description={description}
        imageSrc={heroImage.src}
        imageAlt={heroImage.alt}
        mediaFit="contain-bottom"
        priority
        actions={
          <>
            <ActionLink
              href="#timeline"
              className="max-[440px]:w-full max-[440px]:justify-center"
            >
              <CalendarDays aria-hidden className="size-5" /> Season schedule
            </ActionLink>
            {publishedContestants.length > 0 ||
            process.env.NODE_ENV === "development" ? (
              <ActionLink
                href="#contestants"
                variant="secondary"
                className="max-[440px]:w-full max-[440px]:justify-center"
              >
                <UsersRound aria-hidden className="size-5" /> See contestants
              </ActionLink>
            ) : null}
          </>
        }
      />
      <Section labelledBy="about-heading">
        <Reveal>
          <SectionHeading id="about-heading" title="About the show" />
          <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-14">
            <p className={bodyLeadClass}>
              From the first audition to the final performance,{" "}
              <Brush>Dance Plus</Brush> gives young dancers a chance to perform
              their own choreography in front of an audience. Rehearsals build
              the timing, discipline and teamwork it takes to move as a crew.
            </p>
            <p className={bodyLeadClass}>
              Behind the scenes, choreographers, producers, videographers and
              technical crews bring each routine to television. Rehearsal
              footage and interviews give audiences a chance to get to know the
              dancers before they take the stage.
            </p>
          </div>
        </Reveal>
      </Section>
      <Section
        id="timeline"
        labelledBy="timeline-heading"
        tone="studio"
        className="scroll-mt-24 border-y border-paper/10"
      >
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              id="timeline-heading"
              title="2026/27 season schedule"
              lede="Follow the solo dancers and teams from their opening performances in October through the competition rounds to Awards Night in February."
            />
            <div
              id="prize"
              className="mt-8 scroll-mt-28 border-t border-paper/15 pt-7"
            >
              <h3 className="text-lg text-paper">Winning prize</h3>
              <p className="mt-2 text-4xl font-medium tracking-tight text-mic-gold md:text-5xl">
                {prizeAmount}
              </p>
              <p className="mt-3 text-muted">
                Presented to the winner on Awards Night
              </p>
            </div>
          </div>
          <DancePlusTimeline stages={dancePlusStages} />
        </div>
      </Section>
      <ContestantBoard contestants={publishedContestants} />
      <Section id="reach" labelledBy="watch-heading" className="scroll-mt-24">
        <div className="grid items-start gap-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <Reveal>
            <h2 id="watch-heading" className={sectionTitleClass}>
              Where to follow Dance Plus
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
              Watch on <Brush>Slik TV Channel 37</Brush> or tune in to{" "}
              <Brush>Epic Radio 99.3 FM</Brush>. Follow our channels for
              audition announcements, rehearsal clips, performance highlights
              and results.
            </p>
            <ActionLink href="/watch" variant="inline" className="mt-4">
              Watch on FutureFlip
            </ActionLink>
          </Reveal>
          <ul className="divide-y divide-paper/15 border-y border-paper/15">
            {platforms.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 py-5 text-xl font-medium text-paper transition-colors hover:text-mic-gold"
                >
                  <Icon className="size-6" />
                  {name}
                  <span className="sr-only"> (opens in a new tab)</span>
                  <ArrowUpRight
                    aria-hidden
                    className="ml-auto size-5 text-muted group-hover:text-mic-gold"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <InvolvementCard
        id="join"
        fullWidth
        title="Be part of Dance Plus"
        description="Explore our classes or ask about auditions."
        artworkSrc="/images/dance-plus/cta-dancer.png"
        primary={{ href: "/masterclass", label: "Explore masterclasses" }}
        secondary={{
          href: "/contact?reason=Dance%20Plus#contact-form",
          label: "Contact us",
        }}
      />
    </>
  );
}
