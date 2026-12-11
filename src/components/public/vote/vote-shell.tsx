import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";
import { Button } from "@/components/ui/button";

const contestants: readonly {
  name: string;
  role: string;
  mark?: string;
}[] = [
  { name: "Ray Boy Blu", role: "Season 1 champion" },
  { name: "Korvayah", role: "Season 2 champion" },
  { name: "Spiff Apiff", role: "Season 3 champion" },
  { name: "Amazing", role: "Rap Rampage ARMY finalist", mark: "A" },
  { name: "OG Too Sweet", role: "Rap Rampage ARMY finalist", mark: "OT" },
  { name: "Dhopest Rankin", role: "Rap Rampage ARMY finalist", mark: "DR" },
  { name: "1 King Komeh", role: "Rap Rampage ARMY finalist", mark: "1K" },
];

const steps = [
  "Choose the rapper you want to back and press Vote. Sign in with Google if you need to. You come back to the same choice.",
  "Confirm. You get one free vote for that round on that Google account. After you confirm, the vote stays.",
  "You see a success message and a share button. A second attempt shows “You have already voted in this round”.",
] as const;

export function VoteShell() {
  return (
    <>
      <section
        aria-labelledby="round-status-heading"
        className="border-b border-paper/10 bg-studio"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-12 md:px-6 md:py-16">
          <Reveal>
            <h2
              id="round-status-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              No voting round is open.
            </h2>
            <p
              id="vote-closed-note"
              className="mt-4 max-w-2xl text-lg text-muted"
            >
              This list is a preview. A vote counts only after you sign in
              during an open round and confirm. One vote per Google account. You
              cannot change it. Signing in now does not cast a vote.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/vote/rules"
                className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]"
              >
                Read the voting rules
              </Link>
              <Link
                href="/login?next=/vote"
                className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold"
              >
                Sign in
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="roster-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="roster-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Cast your vote
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              Rappers shown are the Rap Rampage champions and Rap Rampage ARMY
              finalists. The organiser can update the list for the current
              season. Live counts appear only while a round is open.
            </p>
          </Reveal>

          <ol
            className="mt-10 border-b border-paper/10"
            aria-describedby="vote-closed-note"
          >
            {contestants.map((contestant, index) => (
              <li key={contestant.name} className="border-t border-paper/10">
                <Reveal delay={Math.min(index * 0.04, 0.2)}>
                  <article className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 py-6 md:grid-cols-[7rem_minmax(0,1fr)_auto] md:items-center md:gap-8">
                    <MediaSlot
                      alt={`${contestant.name}. Photograph to come.`}
                      className="aspect-square w-full"
                      sizes="112px"
                    >
                      {contestant.mark ? (
                        <span
                          aria-hidden
                          className="absolute inset-0 grid place-items-center font-display text-2xl text-paper md:text-3xl"
                        >
                          {contestant.mark}
                        </span>
                      ) : (
                        <span className="absolute inset-x-2 bottom-2 text-center text-xs text-paper/90">
                          Photograph to come
                        </span>
                      )}
                    </MediaSlot>
                    <div>
                      <p className="text-sm text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="text-3xl leading-none text-paper md:text-4xl">
                        {contestant.name}
                      </h3>
                      <p className="mt-2 text-base text-muted">
                        {contestant.role}
                      </p>
                      <p className="mt-1 text-sm font-medium text-mic-gold">
                        No open round
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      disabled
                      aria-describedby="vote-closed-note"
                      className="col-span-2 w-full md:col-span-1 md:w-auto md:min-w-52"
                    >
                      Vote for {contestant.name}
                    </Button>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="how-voting-works"
        aria-labelledby="how-heading"
        className="scroll-mt-28 border-t border-paper/10 bg-studio"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="how-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              How voting works
            </h2>
            <ol className="mt-10 border-b border-paper/10">
              {steps.map((step, index) => (
                <li
                  key={step}
                  className="grid gap-3 border-t border-paper/10 py-6 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span className="font-display text-3xl leading-none text-mic-gold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="max-w-3xl text-lg text-paper">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-3xl text-base text-muted">
              Voting needs a connection. A vote is not stored on your phone to
              send later. One account per person cannot be guaranteed.
            </p>
            <p className="mt-6">
              <Link
                href="/vote/rules"
                className="inline-flex min-h-11 items-center text-base font-semibold text-mic-gold underline-offset-4 hover:underline"
              >
                Read the voting rules
              </Link>
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
