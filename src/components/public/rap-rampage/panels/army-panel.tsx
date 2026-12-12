import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  armyFeature,
  armyMembers,
  armyReleases,
  armyStory,
} from "@/components/public/rap-rampage/content";
import { LinkIndex } from "@/components/public/rap-rampage/link-index";
import {
  PersonPortraitCard,
  personCardGridClass,
} from "@/components/public/person-portrait-card";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export function ArmyPanel() {
  return (
    <>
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
          <SectionHeading id="finalists-heading" title="Finalists" />
        </Reveal>
        <ul className={`mt-10 ${personCardGridClass}`}>
          {armyMembers.map((person) => (
            <li key={person.id} className="min-w-0">
              <PersonPortraitCard person={person} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
