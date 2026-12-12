import type { Metadata } from "next";
import Image from "next/image";
import {
  AudioLines,
  BookOpen,
  Cable,
  Drama,
  Lightbulb,
  MicVocal,
  Scale,
  SlidersHorizontal,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CypherPhotograph } from "@/components/public/about/cypher-photograph";
import { MamudProfile } from "@/components/public/about/mamud-profile";
import { PartnerLogos } from "@/components/public/partners/partner-logos";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { Section } from "@/components/public/rap-rampage/section";
import { JoinButton } from "@/components/ui/join-button";
import { SmallHero } from "@/components/public/small-hero";
import { bodyLeadClass, sectionTitleClass } from "@/lib/typography";

const canonical = "https://futureflipmultimedia.com/about-us";
export const metadata: Metadata = {
  title: "About us",
  description:
    "Discover Future Flip Multimedia, a creative ecosystem connecting emerging talent, music, entertainment, digital innovation and transformative learning opportunities.",
  alternates: { canonical },
  openGraph: {
    type: "website",
    url: canonical,
    title: "About us | Future Flip Multimedia",
    description:
      "More than entertainment. We discover talent, amplify voices, celebrate culture and create opportunities for the next generation of creatives.",
    images: [
      {
        url: "https://futureflipmultimedia.com/images/rap-rampage/cypher-06.jpg",
        alt: "A Rap Rampage cypher in Sierra Leone",
      },
    ],
  },
};

const values = [
  {
    title: "Creativity Without Limits",
    Icon: Lightbulb,
    copy: "We champion originality, encourage experimentation and celebrate ideas that challenge convention.",
  },
  {
    title: "Authenticity",
    Icon: AudioLines,
    copy: "Real voices. Real stories. Real talent. We value genuine expression and believe that individuality is one of the greatest strengths of creative culture.",
  },
  {
    title: "Talent First",
    Icon: MicVocal,
    copy: "We are committed to creating meaningful opportunities for artists, performers and creators to be discovered, supported and celebrated.",
  },
  {
    title: "Innovation with Purpose",
    Icon: SlidersHorizontal,
    copy: "We embrace technology and new ideas to create better experiences, break down barriers and unlock new possibilities for creative communities.",
  },
  {
    title: "Community and Connection",
    Icon: Cable,
    copy: "Culture thrives when people come together. We believe in building connections between artists, audiences, learners, industry professionals and communities that share a passion for creativity.",
  },
  {
    title: "Growth Through Learning",
    Icon: BookOpen,
    copy: "We believe potential grows through knowledge, practice and opportunity. We champion continuous learning, skill development and the sharing of expertise across the creative industries.",
  },
  {
    title: "Integrity and Fairness",
    Icon: Scale,
    copy: "Trust is earned through transparency, accountability and respect. We are committed to fair competition, responsible practices and meaningful relationships with our community.",
  },
  {
    title: "Cultural Celebration",
    Icon: Drama,
    copy: "We believe local stories deserve global stages, and authentic cultural expression deserves to be recognised and respected.",
  },
];

export default function AboutPage() {
  return (
    <>
      <SmallHero
        align="center"
        divider
        title="About us"
        description="Future Flip Multimedia produces Rap Rampage and Dance Plus in Freetown and teaches practical media skills through The Skills Advantage Masterclass."
      />
      <Section id="story" labelledBy="story-title" className="scroll-mt-24">
        <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <figure>
              <CypherPhotograph />
              <figcaption className="mt-3 text-sm text-muted">
                Rap Rampage Cypher
              </figcaption>
            </figure>
          </Reveal>
          <Stagger className="space-y-5">
            <StaggerItem>
              <h2 id="story-title" className={sectionTitleClass}>
                Our story
              </h2>
            </StaggerItem>
            <StaggerItem>
              <p className={bodyLeadClass}>
                Rap Rampage began in 2022 as a place for young Sierra Leonean
                rappers to tell their stories through music and speak about drug
                abuse in their communities.
              </p>
            </StaggerItem>
            <StaggerItem>
              <p className="leading-relaxed text-muted">
                Our work extends from the cypher to the studio. Dance Plus gives
                dancers a stage, and our masterclass teaches people how to film,
                edit and broadcast.
              </p>
            </StaggerItem>
            <StaggerItem>
              <JoinButton href="/rap-rampage" className="min-h-11 items-center">
                <MicVocal className="size-4" aria-hidden />
                Explore our platform
              </JoinButton>
            </StaggerItem>
          </Stagger>
        </div>
      </Section>
      <section aria-labelledby="mission-title" className="bg-paper text-night">
        <div className="mx-auto grid max-w-[var(--content-max)] gap-5 px-4 py-16 md:grid-cols-[1fr_2fr] md:gap-12 md:px-6 md:py-24 lg:py-28">
          <h2
            id="mission-title"
            className="text-3xl font-medium tracking-tight md:text-4xl"
          >
            Our mission
          </h2>
          <p className="max-w-2xl text-xl leading-relaxed md:text-2xl">
            We give young artists a place to perform, reach an audience and
            learn the skills to produce their own work.
          </p>
        </div>
      </section>
      <section
        aria-labelledby="vision-title"
        className="relative isolate bg-night [clip-path:inset(0)]"
      >
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 motion-reduce:absolute"
        >
          <Image
            src="/images/rap-rampage/cypher-02.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-night/80" />
        </div>
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-20 md:px-6 md:py-28 lg:py-36">
          <h2 id="vision-title" className={sectionTitleClass}>
            Our vision
          </h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-paper md:text-2xl">
            A Sierra Leone where emerging artists can reach audiences beyond
            their communities and anyone who wants to work in music, dance or
            media can learn the craft.
          </p>
        </div>
      </section>
      <Section labelledBy="values-title">
        <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-32">
            <h2 id="values-title" className={sectionTitleClass}>
              What we stand for
            </h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted">
              Everything we create, every opportunity we build and every
              community we bring together is guided by the values that define
              who we are.
            </p>
          </div>
          <dl className="border-t border-paper/20">
            {values.map(({ title, Icon, copy }) => (
              <div
                key={title}
                className="border-b border-paper/20 py-5 md:py-6"
              >
                <dt className="flex items-center gap-4 text-xl font-medium text-paper md:text-2xl">
                  <Icon
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-6 shrink-0 text-mic-gold"
                  />
                  {title}
                </dt>
                <dd className="mt-2 pl-10 leading-relaxed text-muted">
                  {copy}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
      <MamudProfile />
      <Section labelledBy="partners-title" className="border-t border-paper/15">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="partners-title" className={sectionTitleClass}>
            Our partners
          </h2>
          <ActionLink href="/partners" variant="inline">
            Partner with us
          </ActionLink>
        </div>
        <PartnerLogos />
      </Section>
      <section
        aria-labelledby="next-title"
        className="border-t border-paper/15 bg-studio"
      >
        <div className="mx-auto flex max-w-[var(--content-max)] flex-wrap items-center justify-between gap-6 px-4 py-16 md:px-6 md:py-24">
          <h2 id="next-title" className={sectionTitleClass}>
            Watch or get in touch
          </h2>
          <div className="flex flex-wrap gap-4">
            <ActionLink href="/watch">Discover new talent</ActionLink>
            <ActionLink href="/contact" variant="inline">
              Get in touch
            </ActionLink>
          </div>
        </div>
      </section>
    </>
  );
}
