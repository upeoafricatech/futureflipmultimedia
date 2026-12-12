/**
 * One record for the current Rap Rampage voting window.
 * Season 4 is live. The finale date is not published, so the window
 * stays unscheduled and the public countdown reads "To be announced".
 * Set opensAt and closesAt (ISO) when the dates are real. Set winner
 * only after the window has closed. Champions and the home list read it.
 */

export type RoundPhase = "unscheduled" | "upcoming" | "open" | "closed";

export type SeasonWinner = {
  id: string;
  name: string;
  season: string;
  bio: string;
  image?: string;
  songs: { title: string; detail?: string }[];
  songsNote?: string;
  links: { href: string; label: string }[];
};

export const rapRampageRound = {
  seasonLabel: "Season 4",
  showLive: true,
  opensAt: null as string | null,
  closesAt: null as string | null,
  winner: null as SeasonWinner | null,
};

const DAY_MS = 86_400_000;

function daysUntil(target: Date, now: Date) {
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / DAY_MS));
}

export function roundPhase(now = new Date()): {
  phase: RoundPhase;
  daysLeft: number | null;
} {
  const opens = rapRampageRound.opensAt
    ? new Date(rapRampageRound.opensAt)
    : null;
  const closes = rapRampageRound.closesAt
    ? new Date(rapRampageRound.closesAt)
    : null;

  if (!opens && !closes) {
    return { phase: "unscheduled", daysLeft: null };
  }
  if (opens && now < opens) {
    return { phase: "upcoming", daysLeft: daysUntil(opens, now) };
  }
  if (closes && now >= closes) {
    return { phase: "closed", daysLeft: 0 };
  }
  if (closes) {
    return { phase: "open", daysLeft: daysUntil(closes, now) };
  }
  return { phase: "open", daysLeft: null };
}

/** A winner is public only after the voting window has closed. */
export function announcedWinner(now = new Date()): SeasonWinner | null {
  if (roundPhase(now).phase !== "closed") return null;
  return rapRampageRound.winner;
}
