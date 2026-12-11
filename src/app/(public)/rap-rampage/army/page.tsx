import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  armyFeature,
  armyMembers,
  armyReleases,
  armyRosterNote,
  armyStory,
  atmosphere,
  outbound,
} from "@/components/public/rap-rampage/content";
import { LinkIndex } from "@/components/public/rap-rampage/link-index";
import { NameIndex } from "@/components/public/rap-rampage/name-index";
import { RapRampageHero } from "@/components/public/rap-rampage/rap-rampage-hero";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export const metadata: Metadata = {
  title: "Rap Rampage ARMY",
  description:
    "The Rap Rampage ARMY: finalists from Seasons 1 and 2, and the records All Game Final and 7 Kings.",
  openGraph: {
    images: [{ url: atmosphere.home, alt: atmosphere.alt }],
  },
};

export default function ArmyPage() {
  return (
    <>
      <RapRampageHero
        current="army"
        title="Rap Rampage ARMY"
        description="A collective of elite rappers who emerged as finalists in Seasons 1 and 2."
        imageSrc={atmosphere.home}
        imageAlt={atmosphere.alt}
        actions={
          <>
            <ActionLink href={outbound.youtube} external>
              Watch on YouTube
            </ActionLink>
            <ActionLink
              href={outbound.audiomackArmy}
              external
              variant="secondary"
            >
              Listen on Audiomack
            </ActionLink>
          </>
        }
      />

      <Section labelledBy="army-story-heading">
        <Reveal>
          <SectionHeading id="army-story-heading" title="The collective" />
          <div className="mt-8 max-w-3xl space-y-5 text-lg text-paper">
            {armyStory.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
        <LinkIndex items={armyReleases} />
        <Reveal>
          <p className="mt-10 max-w-2xl text-lg text-paper">
            {armyFeature.before}{" "}
            <ActionLink href={armyFeature.href} variant="inline">
              {armyFeature.label}
            </ActionLink>
          </p>
        </Reveal>
      </Section>

      <Section
        labelledBy="finalists-heading"
        className="border-t border-paper/10"
      >
        <Reveal>
          <SectionHeading
            id="finalists-heading"
            title="Finalists"
            lede={armyRosterNote}
          />
        </Reveal>
        <NameIndex people={armyMembers} />
      </Section>
    </>
  );
}
