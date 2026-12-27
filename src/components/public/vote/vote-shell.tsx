import { ShareRound } from "@/app/dashboard/votes/confirm";
import { StageArt } from "../stage-art";
import { RefreshButton } from "../refresh-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sectionTitleClass } from "@/lib/typography";
import { publicRounds } from "@/lib/voting-server";
import { phase, shows } from "@/lib/voting";
import { sessionTime, feeLabel } from "@/lib/programmes";
import { RulesWaveLink, VoteSteps } from "./how-voting";
import { VotingWindowNote } from "./voting-window-note";
import { VoteRoster } from "./vote-roster";

const steps = [
  {
    title: "Choose a contestant",
    body: "Select a show and round, then choose the performer you want to support.",
  },
  {
    title: "Confirm your vote",
    body: "Continue without email or sign in. Each choice is final. For a paid round, complete payment before voting closes.",
  },
  {
    title: "Check the results",
    body: "Free votes count immediately. Paid votes count after verification. Return here for the final tally once the team releases it.",
  },
];
export async function VoteShell({ id }: { id?: string }) {
  const rounds = await publicRounds();
  const r = id ? rounds?.find((v) => v.id === id) : rounds?.[0];
  if (id && rounds && !r) notFound();
  const status = r && phase(r);
  return (
    <>
      <section
        id="candidates"
        aria-labelledby="roster-heading"
        className="scroll-mt-20"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <h2 id="roster-heading" className={sectionTitleClass}>
            Voting rounds
          </h2>
          <Link
            className="inline-block py-3 text-mic-gold underline"
            href="/guest"
          >
            Find my guest votes
          </Link>
          {r && rounds ? (
            <>
              {rounds.length > 1 && (
                <nav
                  className="mt-6 flex snap-x gap-3 overflow-x-auto pb-3"
                  aria-label="Voting rounds"
                >
                  {[r, ...rounds.filter((v) => v.id !== r.id)].map((v) => (
                    <Link
                      href={"/vote/" + v.id + "#candidates"}
                      key={v.id}
                      aria-current={r.id === v.id ? "page" : undefined}
                      className="w-60 shrink-0 snap-start rounded-control border border-paper/20 p-4 aria-[current=page]:border-mic-gold aria-[current=page]:bg-studio"
                    >
                      <span className="block text-sm text-mic-gold">
                        {shows[v.show_slug]} · {phase(v)}
                      </span>
                      <span className="mt-1 block break-words font-medium">
                        {v.title}
                      </span>
                      <span className="text-sm text-muted">
                        {v.season_label}
                      </span>
                    </Link>
                  ))}
                </nav>
              )}
              <div className="relative mt-6 overflow-hidden rounded-media border border-paper/15 bg-studio px-5 py-7 sm:p-8">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(var(--dance-violet)_1px,transparent_1.5px)] bg-size-[15px_15px] opacity-50 mask-[linear-gradient(to_left,black,transparent)]"
                />
                <div className="relative flex flex-wrap items-center justify-between gap-5">
                  <div className="min-w-0">
                    <p className="font-medium text-mic-gold">
                      {shows[r.show_slug]} · {r.season_label}
                    </p>
                    <h3 className="mt-2 break-words text-3xl font-medium tracking-tight sm:text-4xl">
                      {r.title}
                    </h3>
                    <p className="mt-3 text-sm text-muted">
                      <span className="inline-block">
                        {sessionTime(r.opens_at)}
                      </span>{" "}
                      –{" "}
                      <span className="inline-block">
                        {sessionTime(r.closes_at)}
                      </span>
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xl font-medium">
                      {status === "Results"
                        ? "Final results"
                        : "Voting " + status?.toLowerCase()}
                    </p>
                    <p className="mt-1 text-mic-gold">
                      {feeLabel(r.fee, r.currency)} ·{" "}
                      {r.fee
                        ? "Vote again after each confirmed payment"
                        : "One free vote per member or guest browser"}
                    </p>
                  </div>
                </div>
                {status === "Closed" && (
                  <p className="mt-4 text-muted">
                    Results will appear here after review.
                  </p>
                )}
                {status === "Open" && r.fee > 0 && (
                  <p className="mt-4 text-muted">
                    Choose a contestant and complete payment before the round
                    closes.
                  </p>
                )}
              </div>
              {(status === "Scheduled" || status === "Open") && (
                <VotingWindowNote
                  next={status === "Scheduled" ? r.opens_at : r.closes_at}
                />
              )}
              <VoteRoster round={r} />
              {r.show_results && (
                <div className="mt-5 w-fit rounded-xl bg-paper p-2 text-night">
                  <ShareRound id={r.id} />
                </div>
              )}
              <Link
                href={"/guest?round=" + r.id}
                className="mt-6 inline-flex min-h-11 items-center text-mic-gold underline underline-offset-4"
              >
                My vote and payment status
              </Link>
            </>
          ) : (
            <div className="mt-6 grid items-center gap-5 rounded-media bg-studio p-5 sm:p-8 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-10">
              <div className="mx-auto w-full max-w-60">
                <StageArt />
              </div>
              <div>
                <h3 className="text-2xl">
                  {rounds
                    ? "No rounds announced yet"
                    : "Voting is temporarily unavailable"}
                </h3>
                <p className="mt-3 text-muted">
                  {rounds
                    ? "Follow the shows while you wait for the next ballot."
                    : "Refresh the page to try again."}
                </p>
                {!rounds && <RefreshButton label="Refresh voting rounds" />}
                <div className="mt-4 flex flex-wrap gap-x-6 text-mic-gold [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:hover:underline">
                  <Link href="/rap-rampage">Rap Rampage</Link>
                  <Link href="/dance-plus">Dance Plus</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      {rounds?.some((x) => x.show_results) && (
        <section className="mx-auto max-w-[var(--content-max)] space-y-3 px-4 pb-12 md:px-6">
          <h2 className={sectionTitleClass}>Results by season</h2>
          {[
            ...new Set(
              rounds.filter((x) => x.show_results).map((x) => x.season_id),
            ),
          ].map((id) => {
            const group = rounds.filter(
              (x) => x.show_results && x.season_id === id,
            );
            return (
              <details
                key={id}
                className="rounded-control border border-paper/20 bg-studio p-4"
              >
                <summary className="cursor-pointer py-2 font-medium">
                  {shows[group[0].show_slug]} · {group[0].season_label}
                </summary>
                {group.map((x) => (
                  <Link
                    className="block border-t border-paper/10 py-3 text-mic-gold underline"
                    href={"/vote/" + x.id + "#candidates"}
                    key={x.id}
                  >
                    {x.title}
                  </Link>
                ))}
              </details>
            );
          })}
        </section>
      )}
      <section className="border-t border-paper/10">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={sectionTitleClass}>How voting works</h2>
            <RulesWaveLink />
          </div>
          <VoteSteps steps={steps} />
          <p className="mt-10 text-muted">
            Voting requires a connection. Votes cannot be queued offline. Keep
            this browser to check your guest votes.
          </p>
        </div>
      </section>
    </>
  );
}
