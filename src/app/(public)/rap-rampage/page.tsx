import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  about,
  aboutMedia,
  achievementLead,
  achievements,
  atmosphere,
  broadcast,
  contactHref,
  facts,
  impact,
  join,
  officialLinks,
  outbound,
  phoneDisplay,
  phoneHref,
  prize,
  showPaths,
  voteHref,
} from "@/components/public/rap-rampage/content";
import { DefinitionRows } from "@/components/public/rap-rampage/definition-rows";
import { EditorialIndex } from "@/components/public/rap-rampage/editorial-index";
import { FactRail } from "@/components/public/rap-rampage/fact-rail";
import { LinkIndex } from "@/components/public/rap-rampage/link-index";
import { MediaFigure } from "@/components/public/rap-rampage/media-figure";
import { PathIndex } from "@/components/public/rap-rampage/path-index";
import { RapRampageHero } from "@/components/public/rap-rampage/rap-rampage-hero";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export const metadata: Metadata = {
  title: "Rap Rampage",
  description:
    "A Freetown rap competition using music to confront drug abuse. On Slik TV and Epic Radio since 2022, now in Season 4. Winning prize Le 100,000.",
  openGraph: {
    images: [{ url: atmosphere.home, alt: atmosphere.alt }],
  },
};

export default function RapRampagePage() {
  return (
    <>
      <RapRampageHero
        current="overview"
        title="Rap Rampage Season 4"
        description="Empowering Sierra Leone’s youth through music, and using the mic to fight drug abuse."
        imageSrc={atmosphere.home}
        imageAlt={atmosphere.alt}
        actions={
          <>
            <ActionLink href={outbound.youtube} external>
              Watch on YouTube
            </ActionLink>
            <ActionLink href={voteHref} variant="secondary">
              Vote for your rapper
            </ActionLink>
          </>
        }
      />

      <div className="mx-auto w-full max-w-[var(--content-max)] px-4 pt-12 md:px-6 md:pt-16">
        <FactRail facts={facts} />
      </div>

      <Section labelledBy="about-heading">
        <div className="grid items-center gap-10 md:grid-cols-12">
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
                <p
                  key={paragraph}
                  className={index === 0 ? "text-paper" : "text-muted"}
                >
                  {paragraph}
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
          <p className="mt-6 max-w-4xl font-display text-4xl leading-tight tracking-tight text-paper md:text-5xl">
            {impact.pull}
          </p>
          <p className="mt-5 max-w-2xl text-lg text-muted">{impact.support}</p>
        </Reveal>
        <EditorialIndex items={impact.items} />
      </Section>

      <Section labelledBy="achievements-heading">
        <Reveal>
          <SectionHeading id="achievements-heading" title="Achievements" />
          <p className="mt-6 max-w-3xl text-lg text-paper">{achievementLead}</p>
          <div className="mt-8">
            <ActionLink href="/rap-rampage/studio" variant="secondary">
              Inside the studio
            </ActionLink>
          </div>
        </Reveal>
        <DefinitionRows items={achievements} />
      </Section>

      <Section labelledBy="prize-heading" className="border-y border-paper/10">
        <Reveal>
          <SectionHeading id="prize-heading" title="The winning prize" />
          <p className="mt-6 font-display text-5xl leading-none tracking-tight text-mic-gold sm:text-6xl md:text-7xl">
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
        <PathIndex items={showPaths} />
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
            className="max-w-3xl text-4xl leading-tight text-paper md:text-6xl"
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
