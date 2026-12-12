import {
  championPhotos,
  champions,
  seasonFour,
} from "@/components/public/rap-rampage/content";
import type { SeasonWinner } from "@/lib/rap-rampage-round";

export type SeasonView = {
  id: string;
  label: string;
  name: string;
  season: string;
  bio: string;
  photos: { src: string; alt: string }[];
  songs: { title: string; detail?: string }[];
  songsNote?: string;
  links: { href: string; label: string }[];
  pending?: boolean;
};

function photosFor(id: string, name: string) {
  const paths = championPhotos[id as keyof typeof championPhotos];
  if (!paths) return [];
  return paths.map((src) => ({ src, alt: name }));
}

export function seasonViews(winner: SeasonWinner | null): SeasonView[] {
  const past: SeasonView[] = champions.map((champion) => ({
    id: champion.id,
    label: champion.season.replace(" champion", ""),
    name: champion.name,
    season: champion.season,
    bio: champion.bio,
    photos: photosFor(champion.id, champion.name),
    songs: [...champion.songs],
    songsNote: champion.songsNote,
    links: [...champion.links],
  }));

  if (winner) {
    return [
      ...past,
      {
        id: winner.id,
        label: "Season 4",
        name: winner.name,
        season: winner.season,
        bio: winner.bio,
        photos: winner.image ? [{ src: winner.image, alt: winner.name }] : [],
        songs: winner.songs,
        songsNote: winner.songsNote,
        links: winner.links,
      },
    ];
  }

  return [
    ...past,
    {
      id: "season-4",
      label: "Season 4",
      name: "Season 4",
      season: "Champion to be announced",
      bio: seasonFour.body,
      photos: [],
      songs: [],
      links: [],
      pending: true,
    },
  ];
}
