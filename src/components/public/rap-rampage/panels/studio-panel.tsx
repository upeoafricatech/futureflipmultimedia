import { Camera } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { EmptyStage } from "@/components/public/empty-stage";
import {
  studioEquipment,
  studioLead,
  studioSkills,
  studioTraining,
} from "@/components/public/rap-rampage/content";
import { EditorialIndex } from "@/components/public/rap-rampage/editorial-index";
import { FactRail } from "@/components/public/rap-rampage/fact-rail";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export function StudioPanel() {
  return (
    <>
      <Section labelledBy="equipment-heading">
        <Reveal>
          <SectionHeading id="equipment-heading" title="The equipment" />
          <p className="mt-6 max-w-3xl text-lg text-paper">{studioLead}</p>
        </Reveal>
        <div className="mt-12">
          <FactRail facts={studioEquipment} columns={3} />
        </div>
      </Section>

      <Section labelledBy="skills-heading" className="border-t border-paper/10">
        <Reveal>
          <SectionHeading
            id="skills-heading"
            title="What they learn"
            lede={studioTraining}
          />
        </Reveal>
        <EditorialIndex items={studioSkills.map((title) => ({ title }))} />
      </Section>

      <Section labelledBy="photos-heading">
        <Reveal>
          <SectionHeading id="photos-heading" title="The room" />
        </Reveal>
        <div className="mt-12">
          <EmptyStage
            icon={Camera}
            title="Studio photographs to be announced"
            body="Photographs of the room will appear here when they are ready."
          />
        </div>
      </Section>
    </>
  );
}
