import type { Metadata } from "next";
import { RapRampageExperience } from "@/components/public/rap-rampage/rap-rampage-experience";
import { latestRapRampageVideos } from "@/lib/youtube-channel";

export const metadata: Metadata = {
  title: "Rap Rampage",
  description:
    "A Freetown rap competition using music to confront drug abuse. On Slik TV and Epic Radio since 2022, now in Season 4. Winning prize Le 100,000.",
  openGraph: {
    images: [
      {
        url: "/images/rap-rampage/hero-collage.png",
        alt: "Rap Rampage moments: stage, crowd and artists",
      },
    ],
  },
};

export default async function RapRampagePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const videos = await latestRapRampageVideos();

  return <RapRampageExperience videos={videos} tab={tab} />;
}
