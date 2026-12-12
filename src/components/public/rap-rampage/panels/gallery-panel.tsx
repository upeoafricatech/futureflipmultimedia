import { Camera } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { EmptyStage } from "@/components/public/empty-stage";
import {
  galleryLead,
  galleryPresenters,
} from "@/components/public/rap-rampage/content";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export function GalleryPanel() {
  return (
    <Section labelledBy="presenters-heading">
      <Reveal>
        <SectionHeading
          id="presenters-heading"
          title={galleryPresenters.names}
          titleClassName="max-w-4xl"
          lede={galleryPresenters.role}
        />
        <p className="mt-8 max-w-2xl text-lg text-paper">{galleryLead}</p>
      </Reveal>

      <div className="mt-12">
        <EmptyStage
          icon={Camera}
          title="Photographs to be announced"
          body="Cypher, presenter and crowd photographs will appear here when they are ready."
        />
      </div>
    </Section>
  );
}