import { Play, Plus } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/public/rap-rampage/section";
import { SectionHeading } from "@/components/public/rap-rampage/section-heading";
import { cn } from "@/lib/utils";
import type { DancePlusContestant } from "./content";
import { ContestantRail } from "./contestant-rail";

// Fictional design samples only. Never mix them with the published roster.
const samples: DancePlusContestant[] = [
  {
    slug: "preview-1",
    stageName: "Zina",
    actType: "Solo dancer",
    bio: "Zina builds her routines around quick footwork, shoulder rolls and a sudden pause just before the beat drops.",
    photoSrc: "/images/dance-plus/preview.png",
    photoAlt: "Dancer in a gold jacket performing under violet lights",
  },
  {
    slug: "preview-2",
    stageName: "Double Tempo",
    actType: "Team",
    bio: "One dancer sets the rhythm and the other answers. The duo trade moves before coming together for a synchronised finish.",
    photoSrc: "/images/dance-plus/preview.png",
    photoAlt: "Two dancers in matching violet tracksuits",
  },
  {
    slug: "preview-3",
    stageName: "Kayo",
    actType: "Solo dancer",
    bio: "Kayo switches between slow, fluid movement and sharp hits, picking out a different instrument with each change of pace.",
    photoSrc: "/images/dance-plus/preview.png",
    photoAlt: "Dancer reaching towards the camera under pink stage lights",
  },
];

function ContestantCard({
  profile,
  previewPanel,
}: {
  profile: DancePlusContestant;
  previewPanel?: number;
}) {
  return (
    <details
      name="dance-plus-profiles"
      className="group overflow-hidden rounded-media bg-studio"
    >
      <summary className="relative isolate flex aspect-[4/5] cursor-pointer list-none items-end justify-between gap-3 overflow-hidden p-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mic-gold sm:p-5 lg:p-6 [&::-webkit-details-marker]:hidden">
        <span
          className={cn(
            "absolute inset-0 -z-20 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105",
            previewPanel !== undefined && "w-[300%]",
          )}
          style={
            previewPanel === undefined
              ? undefined
              : { left: -100 * previewPanel + "%" }
          }
        >
          <Image
            src={profile.photoSrc}
            alt={profile.photoAlt}
            fill
            sizes={
              previewPanel === undefined
                ? "(min-width: 768px) 33vw, 85vw"
                : "1200px"
            }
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
}: {
  contestants: readonly DancePlusContestant[];
}) {
  const preview = process.env.NODE_ENV === "development" && !contestants.length;
  const profiles = preview ? samples : contestants;
  if (!profiles.length) return null;

  return (
    <Section
      id="contestants"
      labelledBy="contestants-heading"
      className="scroll-mt-14 border-b border-paper/10 lg:scroll-mt-24"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 md:mb-8">
        <SectionHeading id="contestants-heading" title="Meet the contestants" />
        {preview && (
          <p className="text-sm text-muted">
            Design preview · Fictional profiles
          </p>
        )}
      </div>
      <ContestantRail>
        {profiles.map((profile, index) => (
          <li
            key={profile.slug}
            className="w-[calc(100%-0.75rem)] max-w-sm shrink-0 snap-start snap-always only:w-full min-[520px]:w-[calc(50%-0.75rem)] md:w-full md:max-w-none"
          >
            <ContestantCard
              profile={profile}
              previewPanel={preview ? index : undefined}
            />
          </li>
        ))}
      </ContestantRail>
    </Section>
  );
}
