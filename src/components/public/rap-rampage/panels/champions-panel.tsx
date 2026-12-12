import { Trophy } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import {
  PersonPortraitCard,
  PersonPortraitPlaceholder,
  personCardGridClass,
} from "@/components/public/person-portrait-card";
import { ChampionFeature } from "@/components/public/rap-rampage/champion-feature";
import {
  champions,
  seasonFour,
  type Champion,
} from "@/components/public/rap-rampage/content";
import {
  announcedWinner,
  type SeasonWinner,
} from "@/lib/rap-rampage-round";
import { sectionTitleClass } from "@/lib/typography";

function portraitSrc(src: string) {
  if (src.startsWith("/images/heroes/")) return undefined;
  return src;
}

function fromWinner(winner: SeasonWinner): Champion {
  return {
    id: winner.id,
    name: winner.name,
    season: winner.season,
    bio: winner.bio,
    songs: winner.songs,
    songsNote: winner.songsNote,
    links: winner.links,
    media: {
      id: `champion-${winner.id}`,
      src: winner.image ?? "/images/heroes/home.jpg",
      alt: winner.image ? winner.name : "Abstract navy graphic",
      lottieSrc: null,
      caption: winner.image ? undefined : "Photograph to come.",
    },
  };
}

export function ChampionsPanel() {
  const winner = announcedWinner();
  const roster = winner ? [...champions, fromWinner(winner)] : champions;

  return (
    <div className="mx-auto w-full max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
      <Reveal>
        <header className="max-w-3xl">
          <h2 className={sectionTitleClass}>Champions</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Rap Rampage has crowned a new champion each season, and each winner
            has carried the Rap Rampage name into a growing music career.
          </p>
        </header>
      </Reveal>

      <ul className={`mt-12 ${personCardGridClass}`}>
        {roster.map((champion) => (
          <li key={champion.id} className="min-w-0">
            <PersonPortraitCard
              person={{
                name: champion.name,
                role: champion.season,
                image: portraitSrc(champion.media.src),
              }}
            />
          </li>
        ))}
        {winner ? null : (
          <li className="min-w-0">
            <PersonPortraitPlaceholder
              icon={Trophy}
              name="Season 4"
              role="Champion to be announced"
            />
          </li>
        )}
      </ul>

      {roster.map((champion, index) => (
        <Reveal key={champion.id} delay={index * 0.05}>
          <ChampionFeature
            champion={champion}
            reverse={index % 2 === 1}
            ruled
          />
        </Reveal>
      ))}

      {winner ? null : (
        <p className="mt-8 max-w-2xl text-base text-muted">{seasonFour.body}</p>
      )}
    </div>
  );
}
