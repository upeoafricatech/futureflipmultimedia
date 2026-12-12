import { HeartHandshake, Mic2, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  about,
  aboutMedia,
  achievementLead,
  achievements,
  broadcast,
  contactHref,
  facts,
  impact,
  join,
  officialLinks,
  phoneDisplay,
  phoneHref,
  prize,
  seasonFour,
  showPaths,
  type ShowNavId,
} from "@/components/public/rap-rampage/content";
import { DefinitionRows } from "@/components/public/rap-rampage/definition-rows";
import { FactRail } from "@/components/public/rap-rampage/fact-rail";
import { IconCards } from "@/components/public/rap-rampage/icon-cards";
import { SeasonVoteCard } from "@/components/public/rap-rampage/season-vote-card";
import { LinkIndex } from "@/components/public/rap-rampage/link-index";
import { MediaFigure } from "@/components/public/rap-rampage/media-figure";
import { PathIndex } from "@/components/public/rap-rampage/path-index";
import { Brush } from "@/components/public/rap-rampage/brush";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";
import { roundPhase } from "@/lib/rap-rampage-round";

type OverviewPanelProps = {
  onOpenTab: (id: ShowNavId) => void;
};

export function OverviewPanel({ onOpenTab }: OverviewPanelProps) {
  return (
    <>
      <div className="mx-auto w-full max-w-[var(--content-max)] space-y-10 px-4 pt-14 md:px-6 md:pt-16">
        <FactRail facts={facts} />
        <SeasonVoteCard
          season={seasonFour.label}
          title={seasonFour.title}
          body={seasonFour.body}
          imageSrc="/images/rap-rampage/hero-collage.png"
          imageAlt="Rap Rampage Season 4"
          votingOpen={roundPhase().phase === "open"}
        />
      </div>

      <Section labelledBy="about-heading">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
          <Reveal className="md:col-span-5">
            <MediaFigure
              {...aboutMedia}
              frameClassName="aspect-[16/10] md:aspect-[4/5]"
              sizes="(min-width: 768px) 40vw, 100vw"
            />
          </Reveal>
          <Reveal className="md:col-span-6 md:col-start-7" delay={0.08}>
            <SectionHeading
              id="about-heading"
              title="Confronting drug abuse through music"
            />
            <div className="mt-8 space-y-5 text-lg">
              {about.map((paragraph, index) => (
                <p key={index} className="leading-relaxed text-muted">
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
        </div>
      </Section>

      <Section labelledBy="impact-heading">
        <Reveal>
          <SectionHeading
            id="impact-heading"
            title="More than a competition"
          />
          <p className="mt-6 max-w-4xl text-3xl font-medium leading-snug tracking-tight text-paper md:text-4xl">
            {impact.pull}
          </p>
          <p className="mt-5 max-w-2xl text-lg text-muted">{impact.support}</p>
        </Reveal>
        <IconCards
          items={[
            { ...impact.items[0], Icon: Mic2 },
            { ...impact.items[1], Icon: Sparkles },
            { ...impact.items[2], Icon: HeartHandshake },
          ]}
        />
      </Section>

      <Section labelledBy="achievements-heading">
        <Reveal>
          <SectionHeading id="achievements-heading" title="Achievements" />
          <p className="mt-6 max-w-3xl text-lg text-paper">{achievementLead}</p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => onOpenTab("studio")}
              className="inline-flex min-h-12 items-center rounded-full border border-paper/35 bg-transparent px-6 text-base font-medium text-paper transition-all duration-200 hover:-translate-y-0.5 hover:border-paper hover:bg-paper/5"
            >
              Inside the studio
            </button>
          </div>
        </Reveal>
        <DefinitionRows items={achievements} />
      </Section>

      <Section labelledBy="prize-heading" className="border-y border-paper/10">
        <Reveal>
          <SectionHeading id="prize-heading" title="The winning prize" />
          <p className="mt-6 text-4xl font-medium leading-none tracking-tight text-mic-gold md:text-5xl">
            {prize.amount}
          </p>
          <p className="mt-6 max-w-2xl text-lg text-muted">{prize.body}</p>
        </Reveal>
      </Section>

      <Section labelledBy="paths-heading">
        <Reveal>
          <SectionHeading
            id="paths-heading"
            title="Champions, ARMY, studio and the cypher"
          />
        </Reveal>
        <PathIndex
          items={showPaths}
          onSelect={(id) => onOpenTab(id)}
        />
      </Section>

      <Section labelledBy="watch-heading">
        <Reveal>
          <SectionHeading
            id="watch-heading"
            title="Watch and follow"
            lede={broadcast.body}
          />
          <p className="mt-4 text-base text-muted">{broadcast.figures}</p>
        </Reveal>
        <LinkIndex items={officialLinks} />
      </Section>

      <Section labelledBy="join-heading" tone="studio">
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
