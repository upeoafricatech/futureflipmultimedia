import * as rap from "@/components/public/rap-rampage/content";
import { seasonViews } from "@/components/public/rap-rampage/season-views";
import {
  dancePlusStages,
  heroImage,
  prizeAmount,
} from "@/components/public/dance-plus/content";
import { danceSchema, rapSchema } from "./schema";

const paragraphs = rap.about.map((runs) =>
  runs.map((run) => (run.brush ? "**" + run.text + "**" : run.text)).join(""),
);
const description =
  "A dance competition for solo dancers and teams across Sierra Leone, presented by FutureFlip Multimedia and Rap Rampage.";

export const defaults = {
  "rap-rampage": rapSchema.parse({
    hero: {
      title: "Rap Rampage",
      description:
        "Empowering Sierra Leone’s youth through music, and using the mic to fight drug abuse.",
      imageSrc: "/images/rap-rampage/hero-collage.png",
      imageAlt: "Rap Rampage moments: stage, crowd and artists",
      primaryLabel: "Watch on YouTube",
      secondaryLabel: "Listen on Audiomack",
      youtube: rap.outbound.youtube,
      audiomack: rap.outbound.audiomackArmy,
      seoDescription:
        "A Freetown rap competition using music to confront drug abuse. On Slik TV and Epic Radio since 2022, now in Season 4. Winning prize Le 100,000.",
    },
    about: {
      title: "About the show",
      introduction: paragraphs[0],
      background: paragraphs[1],
    },
    impact: { ...rap.impact, facts: rap.facts, prize: rap.prize.body },
    achievements: {
      title: "Beyond giving young people a stage to shine",
      description: rap.achievementLead,
      studioTitle: rap.studioTitle,
      studioLead: rap.studioLead,
      studioPhotos: rap.studioPhotos,
      achievements: rap.achievements,
    },
    winners: {
      title: "Seasons and winners",
      description:
        "Rap Rampage has crowned a new champion each season, and each winner has carried the Rap Rampage name into a growing music career.",
      vote: { label: "Vote", href: "/vote" },
      seasons: seasonViews(null).map((s) => ({ pending: false, ...s })),
    },
    army: {
      title: "Rap Rampage ARMY",
      description: rap.armyStory.join(" "),
      releases: rap.armyReleases,
      members: rap.armyMembers,
      feature: rap.armyFeature,
    },
    gallery: {
      title: "Rap Rampage in action",
      description: rap.galleryLead + " " + rap.galleryPresenters.role,
      photos: rap.cypherPhotos,
    },
    watch: {
      title: "Watch and stream",
      description: rap.broadcast.body,
      videos: [],
    },
    join: {
      title: "Get involved in Rap Rampage",
      description: "Ask how to compete or explore a partnership with the show.",
      artworkSrc: "/images/rap-rampage/partnership.png",
      primary: {
        href: "/contact?reason=Rap%20Rampage#contact-form",
        label: "Ask about competing",
      },
      secondary: { href: "/partners", label: "Partner with us" },
    },
  }),
  "dance-plus": danceSchema.parse({
    hero: {
      title: "Dance Plus",
      description,
      imageSrc: heroImage.src,
      imageAlt: heroImage.alt,
      primaryLabel: "Season schedule",
      secondaryLabel: "See contestants",
      seoDescription: description,
    },
    about: {
      title: "About the show",
      introduction:
        "From the first audition to the final performance, **Dance Plus** gives young dancers a chance to perform their own choreography in front of an audience. Rehearsals build the timing, discipline and teamwork it takes to move as a crew.",
      background:
        "Behind the scenes, choreographers, producers, videographers and technical crews bring each routine to television. Rehearsal footage and interviews give audiences a chance to get to know the dancers before they take the stage.",
    },
    schedule: {
      seasons: [
        {
          label: "2026/27 season schedule",
          description:
            "Follow the solo dancers and teams from their opening performances in October through the competition rounds to Awards Night in February.",
          prizeLabel: "Winning prize",
          prizeAmount,
          prizeNote: "Presented to the winner on Awards Night",
          stages: dancePlusStages,
          contestantsTitle: "Meet the contestants",
        },
      ],
    },
    follow: {
      title: "Where to follow Dance Plus",
      description:
        "Watch on **Slik TV Channel 37** or tune in to **Epic Radio 99.3 FM**. Follow our channels for audition announcements, rehearsal clips, performance highlights and results.",
      watch: { label: "Watch on FutureFlip", href: "/watch" },
      youtube: rap.outbound.youtube,
      facebook: rap.outbound.facebook,
      tiktok: rap.outbound.tiktok,
    },
    join: {
      title: "Be part of Dance Plus",
      description: "Explore our classes or ask about auditions.",
      artworkSrc: "/images/dance-plus/cta-dancer.png",
      primary: { href: "/masterclass", label: "Explore masterclasses" },
      secondary: {
        href: "/contact?reason=Dance%20Plus#contact-form",
        label: "Contact us",
      },
    },
  }),
};
