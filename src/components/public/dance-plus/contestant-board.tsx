import { RefreshButton } from "../refresh-button";
import { Play, Plus } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";

import { StageArt } from "../stage-art";
import { ActionLink } from "../rap-rampage/action-link";
import type { DancePlusContestant } from "./content";
import { ContestantRail } from "./contestant-rail";

function ContestantCard({ profile }: { profile: DancePlusContestant }) {
  return (
    <details
      name="show-profiles"
      className="group overflow-hidden rounded-media bg-studio"
    >
      <summary className="relative isolate flex aspect-[4/5] cursor-pointer list-none items-end justify-between gap-3 overflow-hidden p-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mic-gold sm:p-5 lg:p-6 [&::-webkit-details-marker]:hidden">
        <span className="absolute inset-0 -z-20 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105">
          <Image
            src={profile.photoSrc}
            alt={profile.photoAlt}
            fill
            sizes="(min-width: 768px) 33vw, 85vw"
            className="object-cover object-top"
          />
        </span>
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/25 to-transparent"
        />
        <span className="min-w-0">
          {profile.actType && (
            <span className="mb-1 block text-sm font-medium text-mic-gold">
              {profile.actType}
            </span>
          )}
          <span className="block text-2xl font-medium tracking-tight text-paper [overflow-wrap:anywhere] lg:text-3xl">
            {profile.stageName}
          </span>
          <span className="sr-only"> profile</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-paper/60 text-paper transition-colors group-open:border-mic-gold group-open:bg-mic-gold group-open:text-night group-hover:border-mic-gold">
          <Plus
            aria-hidden
            className="size-5 group-open:rotate-45 motion-safe:transition-transform"
          />
        </span>
      </summary>
      <div className="p-5 lg:p-6">
        <p className="leading-relaxed text-muted">{profile.bio}</p>
        {profile.videoUrl && (
          <a
            href={profile.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-mic-gold hover:underline"
          >
            <Play aria-hidden className="size-4" />
            Watch performance
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </details>
  );
}

export function ContestantBoard({
  contestants,
  unavailable,
  roundId,
  title,
}: {
  title: string;
  unavailable?: boolean;
  roundId?: string;
  contestants: readonly DancePlusContestant[];
}) {
  if (!contestants.length)
    return (
      <Section
        id="contestants"
        labelledBy="contestants-heading"
        className="scroll-mt-24 border-b border-paper/10"
      >
        <div className="grid items-center gap-5 text-center md:grid-cols-2 md:gap-12 md:text-left">
          <div className="mx-auto w-full max-w-xs md:max-w-md">
            <StageArt />
          </div>
          <div>
            <SectionHeading
              id="contestants-heading"
              title={
                unavailable
                  ? "We couldn\u2019t load the dancers"
                  : roundId
                    ? "Dance Plus contestants"
                    : "Who\u2019s taking the stage?"
              }
            />
            <p className="mt-4 text-lg text-muted">
              {unavailable
                ? "Check your connection and refresh to see the latest lineup."
                : roundId
                  ? "See the dancers and teams on the ballot for this round."
                  : "The Dance Plus lineup is still to be announced. Solo dancers and crews will appear here once confirmed."}
            </p>
            {unavailable ? (
              <RefreshButton label="Refresh lineup" />
            ) : (
              <ActionLink
                href={roundId ? "/vote/" + roundId : "#reach"}
                className="mt-5"
              >
                {roundId ? "View voting round" : "Follow Dance Plus"}
              </ActionLink>
            )}
          </div>
        </div>
      </Section>
    );

  return (
    <Section
      id="contestants"
      labelledBy="contestants-heading"
      className="scroll-mt-14 border-b border-paper/10 lg:scroll-mt-24"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 md:mb-8">
        <SectionHeading id="contestants-heading" title={title} />
      </div>
      <ContestantRail>
        {contestants.map((profile) => (
          <li
            key={profile.slug}
            className="w-[calc(100%-0.75rem)] max-w-sm shrink-0 snap-start snap-always only:w-full min-[520px]:w-[calc(50%-0.75rem)] md:w-full md:max-w-none"
          >
            <ContestantCard profile={profile} />
          </li>
        ))}
      </ContestantRail>
    </Section>
  );
}
