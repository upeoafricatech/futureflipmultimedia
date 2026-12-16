import { publicRounds } from "@/lib/voting-server";
import { phase } from "@/lib/voting";
import { publicRoster, publishedShow, showMetadata } from "@/lib/shows/public";
import { ArrowUpRight, CalendarDays, UsersRound } from "lucide-react";
import {
  FacebookIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import { Reveal } from "@/components/motion/reveal";
import { ContestantBoard } from "@/components/public/dance-plus/contestant-board";

import { DancePlusTimeline } from "@/components/public/dance-plus/timeline";
import { InvolvementCard } from "@/components/public/involvement-card";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { ShowCopy } from "@/components/public/show-copy";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";
import { SplitHero } from "@/components/public/split-hero";

import { bodyLeadClass, sectionTitleClass } from "@/lib/typography";

export const generateMetadata = () => showMetadata("dance-plus");
export default async function DancePlusPage() {
  const { hero, about, schedule, follow, join } =
    await publishedShow("dance-plus");
  const [season] = schedule.seasons;
  const [rounds, profiles] = await Promise.all([
    publicRounds(),
    publicRoster("dance-plus"),
  ]);
  const ballot = rounds?.find(
    (r) =>
      r.show_slug === "dance-plus" &&
      r.season_id === season.seasonId &&
      ["Open", "Results", "Scheduled"].includes(phase(r)),
  );
  const contestants =
    profiles?.filter((c) => c.seasonId === season.seasonId) ?? [];
  const platforms = [
    { name: "YouTube", href: follow.youtube, Icon: YouTubeIcon },
    { name: "Facebook", href: follow.facebook, Icon: FacebookIcon },
    { name: "TikTok", href: follow.tiktok, Icon: TikTokIcon },
  ];

  return (
    <>
      <SplitHero
        title={hero.title}
        description={hero.description}
        imageSrc={hero.imageSrc}
        imageAlt={hero.imageAlt}
        mediaFit="contain-bottom"
        priority
        actions={
          <>
            <ActionLink
              href="#timeline"
              className="max-[440px]:w-full max-[440px]:justify-center"
            >
              <CalendarDays aria-hidden className="size-5" />{" "}
              {hero.primaryLabel}
            </ActionLink>
            {contestants.length > 0 ? (
              <ActionLink
                href="#contestants"
                variant="secondary"
                className="max-[440px]:w-full max-[440px]:justify-center"
              >
                <UsersRound aria-hidden className="size-5" />{" "}
                {hero.secondaryLabel}
              </ActionLink>
            ) : null}
          </>
        }
      />
      <Section labelledBy="about-heading">
        <Reveal>
          <SectionHeading id="about-heading" title={about.title} />
          <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-14">
            <p className={bodyLeadClass}>
              <ShowCopy text={about.introduction} />
            </p>
            <p className={bodyLeadClass}>
              <ShowCopy text={about.background} />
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
              title={season.label}
              lede={season.description}
            />
            <div
              id="prize"
              className="mt-8 scroll-mt-28 border-t border-paper/15 pt-7"
            >
              <h3 className="text-lg text-paper">{season.prizeLabel}</h3>
              <p className="mt-2 text-4xl font-medium tracking-tight text-mic-gold md:text-5xl">
                {season.prizeAmount}
              </p>
              <p className="mt-3 text-muted">{season.prizeNote}</p>
              {ballot && (
                <ActionLink
                  variant="inline"
                  className="mt-4"
                  href={"/vote/" + ballot.id}
                >
                  {phase(ballot) === "Open"
                    ? "Vote now"
                    : ballot.show_results
                      ? "See voting results"
                      : "Upcoming voting round"}
                </ActionLink>
              )}
            </div>
          </div>
          <DancePlusTimeline
            stages={season.stages.map((s, i) => ({ ...s, id: String(i) }))}
          />
        </div>
      </Section>
      <ContestantBoard
        title={season.contestantsTitle}
        unavailable={profiles === null}
        roundId={ballot?.id}
        contestants={contestants}
      />
      <Section id="reach" labelledBy="watch-heading" className="scroll-mt-24">
        <div className="grid items-start gap-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <Reveal>
            <h2 id="watch-heading" className={sectionTitleClass}>
              {follow.title}
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
              <ShowCopy text={follow.description} />
            </p>
            <ActionLink
              href={follow.watch.href}
              variant="inline"
              className="mt-4"
            >
              {follow.watch.label}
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
      <div className="mx-auto max-w-[var(--content-max)] px-5 py-5">
        <a
          href="/dance-plus/apply"
          className="inline-block rounded-full bg-mic-gold px-6 py-3 font-semibold text-night"
        >
          Explore auditions
        </a>
      </div>
      <InvolvementCard id="join" fullWidth {...join} />
    </>
  );
}
