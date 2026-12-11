import type { Metadata } from "next";
import Link from "next/link";
import { AudienceGains } from "@/components/public/masterclass/audience-gains";
import { CurriculumStrip } from "@/components/public/masterclass/curriculum-strip";
import {
  EventDetails,
  RegisterBand,
} from "@/components/public/masterclass/event-details";
import { FacilitatorBand } from "@/components/public/masterclass/facilitator-band";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = {
  title: "The Skills Advantage Masterclass",
  description:
    "Hands-on training in camera, photography, editing, live streaming, broadcast set-up and AI tools. Date, venue and fee are to be announced.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/home.jpg",
        alt: "FutureFlip Multimedia stage atmosphere",
      },
    ],
  },
};

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function MasterclassPage() {
  return (
    <>
      <PageHero
        title="The Skills Advantage Masterclass"
        description="Learn to create, edit and broadcast professional content, from the first shot to the live stream."
        imageSrc="/images/heroes/home.jpg"
        imageAlt="FutureFlip Multimedia stage atmosphere"
        priority
        actions={
          <>
            <Link href="/contact" className={primaryLink}>
              Tell me when registration opens
            </Link>
            <Link href="#modules" className={secondaryLink}>
              See the seven modules
            </Link>
          </>
        }
      />

      <section aria-labelledby="about-class-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="about-class-heading"
              className="max-w-3xl text-4xl leading-none text-paper md:text-6xl"
            >
              Hands-on training in content and production
            </h2>
            <p className="mt-6 max-w-3xl text-lg text-muted">
              A practical, hands-on training for anyone who wants real skills in
              digital content creation and media production. Whether you are a
              beginner picking up a camera for the first time or a creator
              sharpening your craft, you will learn to plan, capture, edit and
              share content with confidence. The programme brings together core
              production skills and modern AI tools so you can work faster and
              produce better results.
            </p>
          </Reveal>
        </div>
      </section>

      <CurriculumStrip />
      <AudienceGains />
      <EventDetails />
      <FacilitatorBand />
      <RegisterBand />
    </>
  );
}
