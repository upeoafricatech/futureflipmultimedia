import { Reveal } from "@/components/motion/reveal";
import { rapRampageRound, roundPhase } from "@/lib/rap-rampage-round";
import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { RulesWaveLink, VoteSteps } from "./how-voting";
import { VotingWindowNote } from "./voting-window-note";
import { SeasonLiveCard } from "./season-live-card";
import { VoteRoster } from "./vote-roster";

const steps = [
  {
    title: "Pick your rapper",
    body: "Choose the MC you want to back and press Vote.",
  },
  {
    title: "One vote",
    body: "You get one vote. Pressing Vote on another rapper moves it while the round is open.",
  },
  {
    title: "Results open",
    body: "After you vote, every card shows the current count. Press Vote on someone else to move your vote while the round is open.",
  },
] as const;

export function VoteShell() {
  const { phase, daysLeft } = roundPhase();
  const countdown =
    daysLeft === null ? "To be announced" : String(daysLeft);
  const countdownLabel =
    phase === "closed"
      ? "Voting has closed."
      : phase === "open"
        ? "Days left before the winner is announced."
        : "Days left before the winner is announced.";

  return (
    <>
      <section
        id="candidates"
        aria-labelledby="roster-heading"
        className="scroll-mt-28"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 id="roster-heading" className={cn(sectionTitleClass, "text-center")}>
              Cast your vote
            </h2>
            <VotingWindowNote />
            <SeasonLiveCard
              seasonLabel={rapRampageRound.seasonLabel}
              showLive={rapRampageRound.showLive}
              status={
                phase === "open"
                  ? "Voting open"
                  : phase === "closed"
                    ? "Voting closed"
                    : "Voting window to be announced"
              }
              countdown={countdown}
              countdownLabel={countdownLabel}
            />
          </Reveal>
          <VoteRoster />
        </div>
      </section>

      <section
        id="how-voting-works"
        aria-labelledby="how-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="how-heading" className={sectionTitleClass}>
              How voting works
            </h2>
            <RulesWaveLink />
          </div>
          <VoteSteps steps={steps} />
          <p className="mt-10 max-w-3xl text-base text-muted">
            Voting needs a connection. A vote is not stored on your phone to
            send later. One account per person cannot be guaranteed.
          </p>
        </div>
      </section>
    </>
  );
}
