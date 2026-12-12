import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Images, Vote } from "lucide-react";
import { announcedWinner } from "@/lib/rap-rampage-round";
import { Reveal } from "@/components/motion/reveal";
import {
  champions,
  championPhotos,
  cypherPhotos,
  showTabHref,
} from "./rap-rampage/content";
import { Section } from "./rap-rampage/section";
import { SectionHeading } from "./rap-rampage/section-heading";
import { ActionLink } from "./rap-rampage/action-link";

export function HomeChampions() {
  const winner = announcedWinner();
  const winners = champions.map(({ id, name, season, media }) => ({
    id,
    name,
    season,
    image: media.src,
  }));
  if (winner)
    winners.push({ ...winner, image: winner.image ?? cypherPhotos[0].src });
  return (
    <Section
      id="champions"
      labelledBy="champions-title"
      className="scroll-mt-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <Reveal>
          <SectionHeading id="champions-title" title="Rap Rampage champions" />
          <ul className="my-6 divide-y divide-paper/15 border-y border-paper/15">
            {winners.map((person) => (
              <li className="flex items-center gap-4 py-3" key={person.id}>
                <Image
                  src={
                    person.id === "spiff-apiff"
                      ? championPhotos["spiff-apiff"][1]
                      : person.image
                  }
                  alt=""
                  width={64}
                  height={64}
                  className="size-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-xl text-paper">{person.name}</h3>
                  <p className="text-sm text-muted">{person.season}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <ActionLink href={showTabHref.champions} variant="secondary">
              Meet the champions <ArrowRight aria-hidden className="size-4" />
            </ActionLink>
            <ActionLink href="/vote" variant="inline">
              <Vote aria-hidden className="size-5" /> Voting updates
            </ActionLink>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <Link href={showTabHref.gallery} className="group block">
            <div className="grid aspect-[5/4] grid-cols-[1.25fr_1fr] grid-rows-2 gap-1.5 overflow-hidden rounded-media">
              {[cypherPhotos[6], cypherPhotos[4], cypherPhotos[5]].map(
                (photo) => (
                  <div
                    key={photo.src}
                    className="relative overflow-hidden first:row-span-2"
                  >
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 320px, 55vw"
                      className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                    />
                  </div>
                ),
              )}
            </div>
            <span className="mt-3 flex min-h-11 items-center gap-3 font-medium text-paper group-hover:text-mic-gold">
              <Images aria-hidden className="size-5 text-mic-gold" /> Explore
              the cypher gallery{" "}
              <ArrowRight aria-hidden className="ml-auto size-5" />
            </span>
          </Link>
        </Reveal>
      </div>
    </Section>
  );
}
