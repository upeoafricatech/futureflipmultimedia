import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AudiomackIcon, YouTubeIcon } from "@/components/icons/brands";
import { Reveal } from "@/components/motion/reveal";
import { SplitHero } from "@/components/public/split-hero";
import {
  PersonPortraitCard,
  personCardGridClass,
} from "@/components/public/person-portrait-card";
import { ActionLink } from "./action-link";
import { Brush } from "./brush";
import { AchievementCards } from "./achievement-cards";
import { ImpactStories } from "./impact-stories";
import { ChannelStage } from "./channel-stage";
import { CypherGallery } from "./cypher-gallery";
import {
  about,
  achievementLead,
  armyFeature,
  armyMembers,
  armyReleases,
  armyStory,
  broadcast,
  contactHref,
  facts,
  galleryLead,
  galleryPresenters,
  impact,
  join,
  outbound,
  phoneDisplay,
  phoneHref,
  prize,
  type ShowNavId,
} from "./content";
import { FactRail } from "./fact-rail";
import { LinkIndex } from "./link-index";
import { SeasonStage } from "./season-stage";
import { seasonViews } from "./season-views";
import { Section } from "./section";
import { SectionHeading } from "./section-heading";
import { SectionJump } from "./section-jump";
import { announcedWinner } from "@/lib/rap-rampage-round";
import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { ChannelVideo } from "@/lib/youtube-channel";

type RapRampageExperienceProps = {
  videos: ChannelVideo[];
  tab?: string;
};

function isShowNavId(value: string | undefined): value is ShowNavId {
  return (
    value === "overview" ||
    value === "champions" ||
    value === "army" ||
    value === "studio" ||
    value === "gallery"
  );
}

export function RapRampageExperience({
  videos,
  tab,
}: RapRampageExperienceProps) {
  const seasons = seasonViews(announcedWinner());

  return (
    <>
      <SectionJump tab={isShowNavId(tab) ? tab : undefined} />
      <SplitHero
        title="Rap Rampage"
        description="Empowering Sierra Leone’s youth through music, and using the mic to fight drug abuse."
        imageSrc="/images/rap-rampage/hero-collage.png"
        imageAlt="Rap Rampage moments: stage, crowd and artists"
        mediaFit="contain"
        priority
        actions={
          <>
            <ActionLink href={outbound.youtube} external>
              <YouTubeIcon className="size-5 transition-transform duration-200 group-hover:scale-110" />
              Watch on YouTube
            </ActionLink>
            <ActionLink
              href={outbound.audiomackArmy}
              variant="secondary"
              external
            >
              <AudiomackIcon className="h-5 transition-transform duration-200 group-hover:scale-110" />
              Listen on Audiomack
            </ActionLink>
          </>
        }
      />

      <Section id="about" labelledBy="about-heading" className="scroll-mt-28">
        <Reveal>
          <SectionHeading id="about-heading" title="About the show" />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {about.map((paragraph, index) => (
              <p key={index} className="text-lg leading-relaxed text-muted">
                {paragraph.map((run) =>
                  run.brush ? (
                    <Brush key={run.text}>{run.text}</Brush>
                  ) : (
                    <span key={run.text}>{run.text}</span>
                  ),
                )}
              </p>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section
        id="impact"
        labelledBy="impact-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <h2
            id="impact-heading"
            className={cn(sectionTitleClass, "mx-auto max-w-3xl text-center")}
          >
            {impact.pull}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-muted">
            {impact.support}
          </p>
        </Reveal>
        <div className="mt-10">
          <FactRail facts={facts} />
        </div>
        <ImpactStories />
        <p className="mx-auto mt-10 max-w-2xl text-center text-lg leading-relaxed text-muted">
          {prize.body}
        </p>
      </Section>

      <Section
        id="achievements"
        labelledBy="achievements-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <h2
            id="achievements-heading"
            className={cn(sectionTitleClass, "mx-auto max-w-3xl text-center")}
          >
            Beyond giving young people a stage to shine
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-muted">
            {achievementLead}
          </p>
        </Reveal>
        <AchievementCards />
      </Section>

      <Section
        id="seasons"
        labelledBy="seasons-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <SectionHeading
              id="seasons-heading"
              title="Seasons and winners"
              lede="Rap Rampage has crowned a new champion each season, and each winner has carried the Rap Rampage name into a growing music career."
            />
            <Link
              href="/vote"
              className="group mt-1 inline-flex shrink-0 items-center gap-2 text-base font-medium text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold"
            >
              Vote
              <ArrowRight
                className="size-4 transition duration-200 group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
        </Reveal>
        <SeasonStage seasons={seasons} />
      </Section>

      <Section
        id="army"
        labelledBy="army-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading id="army-heading" title="Rap Rampage ARMY" />
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
            {armyStory.join(" ")}
          </p>
        </Reveal>
        <LinkIndex items={armyReleases} />
        <ul className={`mt-8 ${personCardGridClass}`}>
          {armyMembers.map((person) => (
            <li key={person.id} className="min-w-0">
              <PersonPortraitCard person={person} />
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-lg text-paper">
          {armyFeature.before}{" "}
          <ActionLink href={armyFeature.href} variant="inline">
            {armyFeature.label}
          </ActionLink>
        </p>
      </Section>

      <Section
        id="in-action"
        labelledBy="action-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading id="action-heading" title="Rap Rampage in action" />
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
            {galleryLead} {galleryPresenters.role}
          </p>
        </Reveal>
        <CypherGallery />
      </Section>

      <Section
        id="watch"
        labelledBy="watch-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading
            id="watch-heading"
            title="Watch and stream"
            lede="The latest upload from the Rap Rampage channel plays on the large screen. Choose another video beside it and it takes that screen."
          />
          <p className="mt-4 max-w-3xl text-base text-muted">{broadcast.body}</p>
        </Reveal>
        <ChannelStage videos={videos} />
      </Section>

      <Section
        id="join"
        labelledBy="join-heading"
        tone="studio"
        className="scroll-mt-28"
      >
        <Reveal>
          <h2
            id="join-heading"
            className="max-w-3xl text-3xl font-medium leading-snug tracking-tight text-paper md:text-4xl"
          >
            {join.title}
          </h2>
          <p className="mt-5 text-lg text-muted">{join.place}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink href={phoneHref}>Call {phoneDisplay}</ActionLink>
            <ActionLink href={contactHref} variant="secondary">
              Get in touch
            </ActionLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
