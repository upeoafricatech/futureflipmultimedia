export type DancePlusStage = {
  id: string;
  when: string;
  title: string;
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
  actType?: "Solo dancer" | "Team";
  bio: string;
  photoSrc: string;
  photoAlt: string;
  videoUrl?: string;
  lottieSrc?: string | null;
};

export const dancePlusStages: readonly DancePlusStage[] = [
  {
    id: "planning",
    title: "Preparation",
    when: "October",
    detail: "Finalise rules, budget, production plan and partnerships.",
  },
  {
    id: "kickoff",
    title: "Opening performances",
    when: "October to November",
    detail: "Dancers and teams take the stage as the competition begins.",
  },
  {
    id: "continues",
    title: "Competition rounds",
    when: "December to January",
    detail: "The competition continues through December and January.",
  },
  {
    id: "awards",
    title: "Awards Night",
    when: "February",
    detail: "The results are announced and the winner receives the prize.",
  },
];

/** Published profiles with recorded consent. Empty until those records exist. */
export const publishedContestants: readonly DancePlusContestant[] = [];

export const prizeAmount = "Le 30,000";

export const heroImage = {
  src: "/images/dance-plus/hero-collage.png",
  alt: "Dance Plus artwork featuring three dancers in gold, white and violet",
} as const;
