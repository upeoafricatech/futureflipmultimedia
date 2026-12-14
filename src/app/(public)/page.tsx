import { StructuredData } from "@/components/public/structured-data";
import { company } from "@/lib/content";
import { getPublicBrand } from "@/lib/public-brand";
import { watchChannel } from "@/lib/youtube-server";
import { publicRounds } from "@/lib/voting-server";
import { phase, shows } from "@/lib/voting";
import { sessionTime } from "@/lib/programmes";
import type { Metadata } from "next";
import { HomeHero, heroArt } from "@/components/public/home-hero";
import { HomeShows } from "@/components/public/home-shows";
import { HomeWatch } from "@/components/public/home-watch";
import { HomeChampions } from "@/components/public/home-champions";
import { HomeMasterclass } from "@/components/public/home-masterclass";
import { HomeAboutTeaser } from "@/components/public/home-about-teaser";
import { HomeOnAir } from "@/components/public/home-on-air";
import { InvolvementCard } from "@/components/public/involvement-card";
import { rapRampageRound } from "@/lib/rap-rampage-round";

const description =
  "Watch Rap Rampage and Dance Plus, follow Sierra Leone’s performers and learn media production with FutureFlip Multimedia in Freetown.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "Youth voices. Big stages. Real skills.",
  description,
  openGraph: {
    url: company.domain,
    title: "FutureFlip Multimedia",
    description,
    images: [heroArt],
  },
};

export default async function HomePage() {
  const [rounds, { live }, brand] = await Promise.all([
    publicRounds(),
    watchChannel(),
    getPublicBrand(),
  ]);
  const ballot = rounds?.find((r) => phase(r) === "Open");
  return (
    <>
      <StructuredData
        value={{
          "@graph": [
            {
              "@type": "Organization",
              "@id": company.domain + "/#organization",
              name: company.name,
              url: company.domain,
              logo: brand.logo || new URL(brand.large, company.domain).href,
            },
            {
              "@type": "WebSite",
              name: company.name,
              url: company.domain,
              publisher: { "@id": company.domain + "/#organization" },
            },
          ],
        }}
      />
      {live ? (
        <HomeOnAir
          mode="live"
          title={live.title}
          detail="Streaming on YouTube"
          href="/watch/live"
          cta="Watch live"
        />
      ) : ballot ? (
        <HomeOnAir
          mode="voting"
          title={shows[ballot.show_slug] + " · " + ballot.title}
          detail={"Voting closes " + sessionTime(ballot.closes_at)}
          href={"/vote/" + ballot.id}
          cta="Vote"
        />
      ) : (
        <HomeOnAir
          mode="next"
          title={`Rap Rampage · ${rapRampageRound.seasonLabel}`}
          detail="Twice a week on Slik TV Channel 37 and Epic Radio 99.3 FM"
          href="#watch"
          cta="Episodes"
        />
      )}
      <HomeHero />
      <HomeShows />
      <HomeWatch />
      <HomeChampions />
      <HomeMasterclass />
      <HomeAboutTeaser />
      <InvolvementCard
        id="get-involved"
        fullWidth
        title="Partner with FutureFlip"
        description="Support a competition, sponsor a masterclass or bring a production idea to our team."
        primary={{ href: "/partners", label: "Partner with us" }}
        secondary={{ href: "/contact", label: "Contact us" }}
      />
    </>
  );
}
