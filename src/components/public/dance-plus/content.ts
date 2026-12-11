export type DancePlusStage = {
  id: string;
  when: string;
  detail: string;
  /**
   * Inclusive ISO dates (YYYY-MM-DD). Leave unset until a real window exists.
   * The timeline highlights a stage only when both dates are set.
   */
  startsOn?: string;
  endsOn?: string;
};

export type DancePlusContestant = {
  slug: string;
  stageName: string;
  bio: string;
  photoSrc: string;
  photoAlt: string;
  videoUrl?: string;
  lottieSrc?: string | null;
};

export const dancePlusStages: readonly DancePlusStage[] = [
  {
    id: "planning",
    when: "October",
    detail: "Finalise rules, budget, production plan and partnerships.",
  },
  {
    id: "kickoff",
    when: "October to November",
    detail: "Dance Plus competition kicks off.",
  },
  {
    id: "continues",
    when: "December to January",
    detail: "Dance Plus competition continues.",
  },
  {
    id: "awards",
    when: "February",
    detail: "Awards Night, results and prize presentation.",
  },
];

export const dancePlusImpacts = [
  {
    title: "Discover talent",
    detail:
      "Find and showcase talented dancers and dance teams across the country.",
  },
  {
    title: "Build skills",
    detail:
      "Encourage creativity, teamwork, discipline and positive self-expression.",
  },
  {
    title: "Create opportunity",
    detail:
      "Open work for choreographers, producers, videographers and technical crews.",
  },
  {
    title: "Public exposure",
    detail:
      "Give contestants a structured competition and live performance experience.",
  },
  {
    title: "Partner value",
    detail:
      "Create media and promotional opportunities for participants and partners.",
  },
] as const;

/** Published profiles with recorded consent. Empty until those records exist. */
export const publishedContestants: readonly DancePlusContestant[] = [];

export const prizeAmount = "Le 30,000";

export const heroImage = {
  src: "/images/heroes/home.jpg",
  alt: "Abstract navy graphic",
} as const;
