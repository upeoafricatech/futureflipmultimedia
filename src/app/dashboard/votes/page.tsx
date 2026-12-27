import { offlineOptions } from "@/lib/offline-server";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { publicRounds, voteRecords } from "@/lib/voting-server";
import { phase, shows } from "@/lib/voting";
import { support, voteLabel } from "@/lib/vote-activity";
import { feeLabel, sessionTime } from "@/lib/programmes";
import { amount } from "@/lib/customer-payments";
import { checkoutOptions } from "@/lib/ticket-gateway";
import { AdminPage, AdminBtn, inputClass } from "@/components/admin/ui";
import { VoteRoster } from "@/components/public/vote/vote-roster";
import { Thumb } from "@/components/admin/studio/Thumb";
import { Countdown } from "../countdown";
import { Confirmation, ShareRound } from "./confirm";
import { Celebration } from "../classes/celebration";

const tabs = {
  rounds: "Voting rounds",
  history: "My votes",
  results: "Results",
};
const base = "/dashboard/votes";
const panel = "rounded-xl border border-line bg-white p-5 wrap-anywhere";
export default async function VoteHistory({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  await requireUser(base);
  const [rounds, history, q] = await Promise.all([
    publicRounds(),
    voteRecords().catch(() => null),
    searchParams,
  ]);
  if (!history)
    return <p role="alert">Unable to load votes. Refresh before submitting.</p>;
  const tab = q.tab === "history" || q.tab === "results" ? q.tab : "rounds";
  const r = rounds?.find((x) => x.id === q.round);
  const mine = history.find((v) => v.round_id === q.round);
  const choice = r?.choices.find((c) => c.id === q.pick);
  const canChoose =
    r &&
    phase(r) === "Open" &&
    (!mine ||
      (r.fee > 0 && mine.status === "counted") ||
      (mine.status === "rejected" && !!mine.method));
  const source =
    tab === "history"
      ? history
      : (rounds ?? []).filter((x) => x.show_results === (tab === "results"));
  const seasons = new Map(
    source
      .filter((x) => !q.show || x.show_slug === q.show)
      .map((x) => [x.season_id, x.season_label]),
  );
  const visible = source.filter(
    (x) =>
      (!q.show || q.show === x.show_slug) &&
      (!seasons.has(q.season) || q.season === x.season_id) &&
      (!q.search ||
        x.title.toLowerCase().includes(String(q.search).toLowerCase().trim())),
  );
  const stats = support(visible.filter((x) => "round_id" in x));
  const params = new URLSearchParams({ tab });
  for (const key of ["show", "season", "search"])
    if (typeof q[key] === "string" && q[key]) params.set(key, q[key]);
  const back = base + "?" + params;
  return (
    <AdminPage
      title="My votes"
      action={
        <AdminBtn href="/guest" variant="ghost">
          Find guest votes
        </AdminBtn>
      }
    >
      <nav
        aria-label="Voting"
        className="mb-5 flex w-fit rounded-xl border border-line bg-white p-1 text-sm font-medium"
      >
        {Object.entries(tabs).map(([k, label]) => (
          <Link
            key={k}
            href={base + "?tab=" + k}
            aria-current={tab === k ? "page" : undefined}
            className="grid min-h-11 place-items-center rounded-lg px-3 text-center aria-[current=page]:bg-brand-600 aria-[current=page]:text-paper sm:px-5"
          >
            {label}
          </Link>
        ))}
      </nav>
      {!rounds && (
        <p role="alert">Voting rounds are temporarily unavailable.</p>
      )}
      {q.round ? (
        <div className="space-y-4">
          <Link className="inline-block text-brand-600 underline" href={back}>
            Back to {tabs[tab].toLowerCase()}
          </Link>
          {!r && <p>This ballot is no longer available.</p>}
          {r && (
            <div className={panel + " space-y-3"}>
              <p className="text-sm font-medium text-brand-600">
                {shows[r.show_slug]} · {r.season_label} · {phase(r)}
              </p>
              <h2 className="text-2xl font-semibold">{r.title}</h2>
              <p>
                {feeLabel(r.fee, r.currency)} ·{" "}
                {r.fee
                  ? "Each additional vote needs a separate payment."
                  : "One free vote per member."}
              </p>
              {phase(r) === "Open" && <p>Closes {sessionTime(r.closes_at)}</p>}
              {phase(r) === "Scheduled" && (
                <p>Opens {sessionTime(r.opens_at)}</p>
              )}
              {phase(r) === "Closed" && (
                <p>Results will appear after review.</p>
              )}
              {mine && (
                <div
                  role="status"
                  className="space-y-2 rounded-lg bg-surface-2 p-4"
                >
                  {mine.status === "counted" && <Celebration burst />}
                  <h3 className="text-xl font-semibold">{voteLabel(mine)}</h3>
                  <p>
                    {mine.artist} · {sessionTime(mine.created_at)}
                  </p>
                  {mine.code && (
                    <Link
                      className="text-brand-600 underline"
                      href={"/dashboard/payments?code=" + mine.code}
                    >
                      View payment and receipt
                    </Link>
                  )}
                </div>
              )}
              {canChoose && choice?.photo ? (
                <div className="max-w-xl space-y-4">
                  <Confirmation
                    offline={await offlineOptions()}
                    mode={
                      r.fee > 0 && r.currency === "SLE"
                        ? await checkoutOptions()
                        : null
                    }
                    key={r.id + choice.id}
                    round={r}
                    choice={choice}
                  />
                  <Link
                    className="inline-block text-brand-600 underline"
                    href={back + "&round=" + r.id}
                  >
                    Change selection
                  </Link>
                </div>
              ) : (
                <ShareRound id={r.id} />
              )}
            </div>
          )}
          {r && (!canChoose || !choice?.photo) && (
            <div className="rounded-xl bg-night px-4 pb-6 pt-1 text-paper sm:px-6">
              <VoteRoster round={r} member locked={!canChoose} />
            </div>
          )}
        </div>
      ) : (
        <>
          <form
            action={base}
            className="mb-4 grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto_auto]"
          >
            <input type="hidden" name="tab" value={tab} />
            <input
              name="search"
              aria-label="Round name"
              placeholder="Find a round"
              defaultValue={q.search}
              className={inputClass}
            />
            <select
              name="show"
              aria-label="Programme"
              defaultValue={q.show}
              className={inputClass}
            >
              <option value="">All programmes</option>
              {Object.entries(shows).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              name="season"
              aria-label="Season"
              defaultValue={q.season}
              className={inputClass}
            >
              <option value="">All seasons</option>
              {[...seasons].map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <AdminBtn type="submit">Filter</AdminBtn>
            {(q.show || q.season || q.search) && (
              <AdminBtn href={base + "?tab=" + tab} variant="ghost">
                Clear
              </AdminBtn>
            )}
          </form>
          {tab === "history" && (
            <section className={panel + " mb-5"}>
              <h2 className="font-semibold">My support</h2>
              <dl className="my-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {Object.entries({
                  Confirmed: stats.confirmed,
                  Artists: stats.artists,
                  Seasons: stats.seasons,
                  Free: stats.free,
                  Paid: stats.paid,
                }).map(([label, n]) => (
                  <div key={label} className="rounded-lg bg-surface-2 p-3">
                    <dt className="text-sm">{label}</dt>
                    <dd className="text-2xl font-semibold text-brand-600">
                      {n}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm">
                Confirmed spending ·{" "}
                {[...stats.spending]
                  .map(([currency, n]) => amount(n, currency))
                  .join(" · ") || "No charges"}
              </p>
            </section>
          )}
          {!visible.length && (
            <div className={panel}>
              {q.show || q.season || q.search
                ? "No rounds match these filters."
                : tab === "history"
                  ? "Your votes will appear here."
                  : tab === "results"
                    ? "No results have been published yet."
                    : "No rounds announced yet."}
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((x) => {
              const record =
                "round_id" in x ? x : history.find((v) => v.round_id === x.id);
              const ballot =
                "choices" in x ? x : rounds?.find((v) => v.id === x.round_id);
              const state = ballot && phase(ballot);
              const photo = ballot?.choices.find(
                (c) => c.photo && (!record || record.contestant_id === c.id),
              );
              return (
                <article key={x.id} className={panel + " flex flex-col gap-3"}>
                  <div className="flex items-center gap-3">
                    {photo && (
                      <Thumb
                        src={photo.photo}
                        alt={photo.alt ?? ""}
                        className="h-20 w-16 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm text-brand-600">
                        {shows[x.show_slug]} · {x.season_label}
                      </p>
                      <h2 className="text-xl font-semibold">{x.title}</h2>
                    </div>
                  </div>
                  {record && (
                    <p>
                      {record.artist} · {voteLabel(record)}
                      <br />
                      <span className="text-sm text-body">
                        {sessionTime(record.created_at)} ·{" "}
                        {feeLabel(record.fee, record.currency)}
                      </span>
                    </p>
                  )}
                  {record?.code && (
                    <Link
                      className="text-sm text-brand-600 underline"
                      href={"/dashboard/payments?code=" + record.code}
                    >
                      Payment details
                    </Link>
                  )}
                  {ballot && (
                    <>
                      <p className="text-sm">
                        {state} ·{" "}
                        {sessionTime(
                          state === "Scheduled"
                            ? ballot.opens_at
                            : ballot.closes_at,
                        )}
                        {!record && " · " + feeLabel(x.fee, x.currency)}
                      </p>
                      {(state === "Scheduled" || state === "Open") && (
                        <div className="w-fit rounded-lg bg-night px-3 pb-2">
                          <Countdown
                            starts={
                              state === "Scheduled"
                                ? ballot.opens_at
                                : ballot.closes_at
                            }
                            prefix={
                              state === "Scheduled" ? "Opens in" : "Closes in"
                            }
                          />
                        </div>
                      )}
                      <div className="mt-auto">
                        <AdminBtn href={back + "&round=" + ballot.id}>
                          {ballot.show_results
                            ? "View results"
                            : record
                              ? record.status === "counted" &&
                                ballot.fee > 0 &&
                                state === "Open"
                                ? "Vote again"
                                : "View vote"
                              : state === "Open"
                                ? "Vote now"
                                : "View round"}
                        </AdminBtn>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </AdminPage>
  );
}
