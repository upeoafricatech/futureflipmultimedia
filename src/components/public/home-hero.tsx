import { Compass, Play } from "lucide-react";
import { SplitHero } from "./split-hero";
import { ActionLink } from "./rap-rampage/action-link";

export const heroArt = {
  url: "/images/heroes/futureflip.png",
  alt: "Rap Rampage presenters with a dancer, camera operator and cypher crowd",
};

export function HomeHero() {
  return (
    <SplitHero
      title={
        <>
          Youth voices
          <br />
          Big stages
          <br />
          <span className="text-mic-gold">Real skills</span>
        </>
      }
      description="Watch Sierra Leone’s rappers and dancers compete, or learn to film, edit and broadcast with FutureFlip."
      imageSrc={heroArt.url}
      imageAlt={heroArt.alt}
      mediaFit="contain-bottom"
      priority
      actions={
        <>
          <ActionLink
            href="/watch"
            className="justify-center max-sm:flex-1 max-sm:px-3 whitespace-nowrap"
          >
            <Play aria-hidden className="size-4 fill-current" /> Watch now
          </ActionLink>
          <ActionLink
            href="#shows"
            variant="secondary"
            className="justify-center max-sm:flex-1 max-sm:px-3 whitespace-nowrap"
          >
            <Compass aria-hidden className="size-5" /> Our shows
          </ActionLink>
        </>
      }
    />
  );
}
