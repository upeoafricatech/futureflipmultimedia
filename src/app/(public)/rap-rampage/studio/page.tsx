import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import {
  atmosphere,
  studioEquipment,
  studioLead,
  studioMedia,
  studioSkills,
  studioTraining,
} from "@/components/public/rap-rampage/content";
import { EditorialIndex } from "@/components/public/rap-rampage/editorial-index";
import { FactRail } from "@/components/public/rap-rampage/fact-rail";
import { MediaFigure } from "@/components/public/rap-rampage/media-figure";
import { RapRampageHero } from "@/components/public/rap-rampage/rap-rampage-hero";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export const metadata: Metadata = {
  title: "Rap Rampage studio",
  description:
    "The Rap Rampage studio, where young artists write, record and learn the craft, and can be hired after training.",
  openGraph: {
    images: [{ url: atmosphere.legal, alt: atmosphere.alt }],
  },
};

export default function StudioPage() {
  return (
    <>
      <RapRampageHero
        current="studio"
        title="The studio"
        description="Where raw talent becomes finished music."
        imageSrc={atmosphere.legal}
        imageAlt={atmosphere.alt}
      />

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
          <SectionHeading
            id="photos-heading"
            title="The room"
            lede="Photographs of the studio are to be announced."
          />
        </Reveal>
        <ul className="mt-12 grid gap-10 md:grid-cols-12">
          <li className="md:col-span-8">
            <Reveal>
              <MediaFigure
                {...studioMedia[0]}
                frameClassName="aspect-[16/9]"
                sizes="(min-width: 768px) 66vw, 100vw"
              />
            </Reveal>
          </li>
          <li className="md:col-span-4 md:mt-16">
            <Reveal delay={0.08}>
              <MediaFigure
                {...studioMedia[1]}
                frameClassName="aspect-[3/4]"
                sizes="(min-width: 768px) 30vw, 100vw"
              />
            </Reveal>
          </li>
        </ul>
      </Section>
    </>
  );
}
