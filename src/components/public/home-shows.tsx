import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { prizeAmount, heroImage } from "./dance-plus/content";
import { prize } from "./rap-rampage/content";
import { Section } from "./rap-rampage/section";
import { SectionHeading } from "./rap-rampage/section-heading";

const shows = [
  {
    name: "Rap Rampage",
    href: "/rap-rampage",
    prize: prize.amount,
    image: "/images/rap-rampage/hero-collage.png",
    copy: "Follow young MCs from the cypher to the final battle as they use rap to speak out against drug abuse. Tune in twice a week on Slik TV and Epic Radio, or stream the show live online.",
    background: "bg-gradient-to-tr from-night via-pl-purple to-mic-gold/30",
  },
  {
    name: "Dance Plus",
    href: "/dance-plus",
    prize: prizeAmount,
    image: heroImage.src,
    copy: "Meet solo dancers and crews from across Sierra Leone as they compete for the top spot. Follow them from rehearsals to centre stage as they refine their routines ahead of Awards Night in February.",
    background: "bg-gradient-to-tr from-night via-pl-purple to-dance-violet/60",
  },
];

export function HomeShows() {
  return (
    <Section
      id="shows"
      labelledBy="shows-heading"
      className="scroll-mt-14 lg:scroll-mt-24"
    >
      <SectionHeading id="shows-heading" title="Our shows" />
      <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-6">
        {shows.map((show, i) => (
          <Reveal key={show.href} delay={i * 0.08}>
            <Link
              href={show.href}
              className="group flex h-full flex-col overflow-hidden rounded-media border border-paper/15 bg-studio hover:border-paper/40"
            >
              <div
                className={`relative aspect-[2/1] overflow-hidden ${show.background}`}
              >
                <Image
                  src={show.image}
                  alt=""
                  fill
                  sizes="(min-width:1200px) 560px, (min-width:768px) 46vw, 100vw"
                  className="origin-bottom object-contain object-bottom motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 md:p-7">
                <h3 className="text-2xl tracking-tight md:text-3xl">
                  {show.name}
                </h3>
                <p className="mt-2 mb-5 text-muted">{show.copy}</p>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-paper/15 pt-4">
                  <span className="flex flex-wrap gap-x-2 text-muted">
                    <span>Winning prize</span>
                    <strong className="font-medium whitespace-nowrap text-mic-gold">
                      {show.prize}
                    </strong>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 font-medium text-paper group-hover:text-mic-gold">
                    See show
                    <ArrowRight
                      aria-hidden
                      className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
