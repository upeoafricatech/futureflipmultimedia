import type { Metadata } from "next";
import { HomeAction } from "@/components/public/home-action";
import { HomeChampions } from "@/components/public/home-champions";
import { HomeFacts } from "@/components/public/home-facts";
import { HomeHero } from "@/components/public/home-hero";
import { HomeAboutTeaser } from "@/components/public/home-about-teaser";
import { HomeNewsletter } from "@/components/public/home-newsletter";
import { HomeOnAir } from "@/components/public/home-on-air";
import { HomePartner } from "@/components/public/home-partner";
import { HomeShows } from "@/components/public/home-shows";
import { HomeWatch } from "@/components/public/home-watch";

export const metadata: Metadata = {
  title: "Youth voices. Big stages. Real skills.",
  description:
    "FutureFlip Multimedia in Freetown produces Rap Rampage, Dance Plus and The Skills Advantage Masterclass.",
  openGraph: {
    title: "Youth voices. Big stages. Real skills.",
    description:
      "Watch Rap Rampage, join Dance Plus, and learn to create and broadcast professional content.",
    images: [
      {
        url: "/images/heroes/home.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      {/*
        Not wired to site_settings yet. Keep mode "next" until admin marks a
        stream, an open vote, or registration. Do not paint a red Live state
        from the draft's "LIVE · SEASON 4" label.
      */}
      <HomeOnAir
        mode="next"
        title="Rap Rampage, Season 4"
        detail="One-hour show, twice a week, on Slik TV and Epic Radio 99.3 FM."
        href="/watch"
        cta="Watch"
      />
      <HomeHero />
      <HomeShows />
      <HomeFacts />
      <HomeChampions />
      <HomeWatch />
      <HomeAboutTeaser />
      <HomeAction />
      <HomePartner />
      <HomeNewsletter />
    </>
  );
}
