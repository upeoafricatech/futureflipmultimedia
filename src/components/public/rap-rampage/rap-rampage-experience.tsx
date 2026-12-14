import { publicRounds } from "@/lib/voting-server";
import { phase } from "@/lib/voting";
import { publicRoster } from "@/lib/shows/public";
import { ContestantBoard } from "../dance-plus/contestant-board";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AudiomackIcon, YouTubeIcon } from "@/components/icons/brands";
import { Reveal } from "@/components/motion/reveal";
import { SplitHero } from "@/components/public/split-hero";
import {
  PersonPortraitCard,
  personCardGridClass,
} from "@/components/public/person-portrait-card";
import { InvolvementCard } from "../involvement-card";
import { ActionLink } from "./action-link";
import { ShowCopy } from "../show-copy";
import { AchievementCards } from "./achievement-cards";
import { ImpactStories } from "./impact-stories";
import { ChannelStage } from "./channel-stage";
import { CypherGallery } from "./cypher-gallery";
import type { ShowNavId } from "./content";
import type { RapPage } from "@/lib/shows/schema";
import { FactRail } from "./fact-rail";
import { LinkIndex } from "./link-index";
import { SeasonStage } from "./season-stage";
import { Section } from "./section";
import { SectionHeading } from "./section-heading";
import { SectionJump } from "./section-jump";
import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { ChannelVideo } from "@/lib/youtube-channel";

type RapRampageExperienceProps = {
  videos: ChannelVideo[];
  page: RapPage;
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

export async function RapRampageExperience({
  videos,
  page,
  tab,
}: RapRampageExperienceProps) {
  const { hero, about, impact, achievements, winners, army, gallery, watch } =
    page;
  const [profiles, rounds] = await Promise.all([
    publicRoster("rap-rampage"),
    publicRounds(),
  ]);
  const ballot = rounds?.find(
    (r) => r.show_slug === "rap-rampage" && phase(r) === "Open",
  );
  const seasons = winners.seasons.map((s) => ({
    ...s,
    id: s.seasonId ?? s.label,
  }));
  const rosters = seasons.map((s) => {
    const group = (profiles ?? []).filter((c) => c.seasonId === s.id);
    return group.length ? (
      <ContestantBoard
        key={s.id}
        title={s.label + " contestants"}
        contestants={group}
      />
    ) : null;
  });

  return (
    <>
      <SectionJump tab={isShowNavId(tab) ? tab : undefined} />
      <SplitHero
        title={hero.title}
        description={hero.description}
        imageSrc={hero.imageSrc}
        imageAlt={hero.imageAlt}
        mediaFit="contain"
        priority
        actions={
          <>
            <ActionLink href={hero.youtube} external>
              <YouTubeIcon className="size-5 transition-transform duration-200 group-hover:scale-110" />
              {hero.primaryLabel}
            </ActionLink>
            <ActionLink href={hero.audiomack} variant="secondary" external>
              <AudiomackIcon className="h-5 transition-transform duration-200 group-hover:scale-110" />
              {hero.secondaryLabel}
            </ActionLink>
          </>
        }
      />

      <Section id="about" labelledBy="about-heading" className="scroll-mt-28">
        <Reveal>
          <SectionHeading id="about-heading" title={about.title} />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[about.introduction, about.background].map((paragraph, index) => (
              <p key={index} className="text-lg leading-relaxed text-muted">
                <ShowCopy text={paragraph} />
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
          <FactRail facts={impact.facts} />
        </div>
        <ImpactStories impact={impact} />
        <p className="mx-auto mt-10 max-w-2xl text-center text-lg leading-relaxed text-muted">
          {impact.prize}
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
            {achievements.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-muted">
            {achievements.description}
          </p>
        </Reveal>
        <AchievementCards {...achievements} />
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
              title={winners.title}
              lede={winners.description}
            />
            <Link
              href={ballot ? "/vote/" + ballot.id : winners.vote.href}
              className="group mt-1 inline-flex shrink-0 items-center gap-2 text-base font-medium text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold"
            >
              {winners.vote.label}
              <ArrowRight
                className="size-4 transition duration-200 group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
        </Reveal>
        <SeasonStage seasons={seasons} rosters={rosters} />
      </Section>

      <Section
        id="army"
        labelledBy="army-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading id="army-heading" title={army.title} />
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
            {army.description}
          </p>
        </Reveal>
        <LinkIndex items={army.releases} />
        <ul className={`mt-8 ${personCardGridClass}`}>
          {army.members.map((person) => (
            <li key={person.name} className="min-w-0">
              <PersonPortraitCard person={person} />
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-lg text-paper">
          {army.feature.before}{" "}
          <ActionLink href={army.feature.href} variant="inline">
            {army.feature.label}
          </ActionLink>
        </p>
      </Section>

      <Section
        id="in-action"
        labelledBy="action-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading id="action-heading" title={gallery.title} />
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
            {gallery.description}
          </p>
        </Reveal>
        <CypherGallery {...gallery} />
      </Section>

      <Section
        id="watch"
        labelledBy="watch-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading id="watch-heading" title={watch.title} />
          <p className="mt-4 max-w-3xl text-base text-muted">
            {watch.description}
          </p>
        </Reveal>
        <ChannelStage videos={videos} />
      </Section>

      <InvolvementCard id="join" {...page.join} />
    </>
  );
}
