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
  actType?: "Solo dancer" | "Team" | "Rapper" | "Group";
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

// Fictional design samples only. Never mix them with the published roster.
export const dancePlusDemo: readonly DancePlusContestant[] = [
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

export const prizeAmount = "Le 30,000";

export const heroImage = {
  src: "/images/dance-plus/hero-collage.png",
  alt: "Dance Plus artwork featuring three dancers in gold, white and violet",
} as const;
