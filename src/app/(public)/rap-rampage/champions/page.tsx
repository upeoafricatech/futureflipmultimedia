import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { ChampionFeature } from "@/components/public/rap-rampage/champion-feature";
import {
  atmosphere,
  champions,
  seasonFour,
  voteHref,
} from "@/components/public/rap-rampage/content";
import { RapRampageHero } from "@/components/public/rap-rampage/rap-rampage-hero";

export const metadata: Metadata = {
  title: "Rap Rampage champions",
  description:
    "Ray Boy Blu, Korvayah and Spiff Apiff, champions of Rap Rampage Seasons 1 to 3. The Season 4 champion is to be announced.",
  openGraph: {
    images: [{ url: atmosphere.legal, alt: atmosphere.alt }],
  },
};

export default function ChampionsPage() {
  return (
    <>
      <RapRampageHero
        current="champions"
        title="Champions"
        description="Rap Rampage has crowned a new champion each season, and each winner has carried the Rap Rampage name into a growing music career."
        imageSrc={atmosphere.legal}
        imageAlt={atmosphere.alt}
        actions={
          <ActionLink href={voteHref} variant="secondary">
            Vote for your rapper
          </ActionLink>
        }
      />

      <div className="mx-auto w-full max-w-[var(--content-max)] px-4 md:px-6">
        {champions.map((champion, index) => (
          <Reveal key={champion.id} delay={index * 0.05}>
            <ChampionFeature
              champion={champion}
              reverse={index % 2 === 1}
              ruled={index > 0}
            />
          </Reveal>
        ))}

        <Reveal>
          <div className="border-t border-paper/10 py-16 md:py-24">
            <p className="text-base font-medium text-mic-gold">
              {seasonFour.label}
            </p>
            <h2 className="mt-3 text-4xl leading-none text-paper md:text-6xl">
              {seasonFour.title}
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              {seasonFour.body}
            </p>
          </div>
        </Reveal>
      </div>
    </>
  );
}
