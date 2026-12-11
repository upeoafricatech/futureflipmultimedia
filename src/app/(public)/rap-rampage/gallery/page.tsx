import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  atmosphere,
  galleryLead,
  galleryMedia,
  galleryPresenters,
  outbound,
} from "@/components/public/rap-rampage/content";
import { MediaFigure } from "@/components/public/rap-rampage/media-figure";
import { RapRampageHero } from "@/components/public/rap-rampage/rap-rampage-hero";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

export const metadata: Metadata = {
  title: "Rap Rampage in action",
  description:
    "The Rap Rampage cypher, with presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah. Photographs to be announced.",
  openGraph: {
    images: [{ url: atmosphere.home, alt: atmosphere.alt }],
  },
};

export default function GalleryPage() {
  return (
    <>
      <RapRampageHero
        current="gallery"
        title="Rap Rampage in action"
        description="From the cypher battles to the crowd, this is Rap Rampage on the ground."
        imageSrc={atmosphere.home}
        imageAlt={atmosphere.alt}
        actions={
          <ActionLink href={outbound.youtube} external>
            Watch on YouTube
          </ActionLink>
        }
      />

      <Section labelledBy="presenters-heading">
        <Reveal>
          <SectionHeading
            id="presenters-heading"
            title={galleryPresenters.names}
            titleClassName="max-w-4xl md:text-5xl"
            lede={galleryPresenters.role}
          />
          <p className="mt-8 max-w-2xl text-lg text-paper">{galleryLead}</p>
        </Reveal>

        <ul className="mt-14 grid gap-10 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
          <li className="md:col-span-7">
            <Reveal>
              <MediaFigure
                {...galleryMedia[0]}
                frameClassName="aspect-[16/10]"
                sizes="(min-width: 768px) 58vw, 100vw"
              />
            </Reveal>
          </li>
          <li className="md:col-span-5 md:mt-24">
            <Reveal delay={0.08}>
              <MediaFigure
                {...galleryMedia[1]}
                frameClassName="aspect-[3/4]"
                sizes="(min-width: 768px) 34vw, 100vw"
              />
            </Reveal>
          </li>
          <li className="md:col-span-5 md:col-start-2">
            <Reveal delay={0.12}>
              <MediaFigure
                {...galleryMedia[2]}
                frameClassName="aspect-[4/3]"
                sizes="(min-width: 768px) 40vw, 100vw"
              />
            </Reveal>
          </li>
        </ul>
      </Section>
    </>
  );
}
