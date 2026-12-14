import { checkoutMode } from "@/lib/ticket-gateway";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { publicRounds } from "@/lib/voting-server";
import { createClient } from "@/lib/supabase/server";
import { phase, shows } from "@/lib/voting";
import { feeLabel, sessionTime } from "@/lib/programmes";
import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { Confirmation, ShareRound } from "./confirm";

export default async function VoteHistory({
  searchParams,
}: {
  searchParams: Promise<{ round?: string; pick?: string }>;
}) {
  const user = await requireUser("/dashboard/votes");
  const db = await createClient();
  const [rounds, history, params] = await Promise.all([
    publicRounds(),
    db
      .from("votes")
      .select("round_id,contestant_id,status,created_at,method,reference")
      .eq("voter_id", user.sub)
      .order("created_at", { ascending: false }),
    searchParams,
  ]);
  if (!rounds || history.error)
    return <p role="alert">Unable to load votes. Refresh before submitting.</p>;
  const r = rounds.find((v) => v.id === params.round);
  const mine = history.data.find((v) => v.round_id === params.round);
  const c = r?.choices.find(
    (x) => x.id === (mine?.contestant_id ?? params.pick),
  );
  return (
    <AdminPage
      title="My votes"
      action={
        <AdminBtn href="/vote" variant="ghost">
          Voting rounds
        </AdminBtn>
      }
    >
      <Link
        className="mb-4 inline-block text-sm text-brand-700 underline"
        href="/guest"
      >
        Find votes made as a guest
      </Link>
      {params.round && !r && <p>This voting round is unavailable.</p>}
      {r && (
        <section className="mb-6 max-w-2xl space-y-4 rounded-xl border border-line bg-white p-5 sm:p-7">
          <p className="text-sm font-medium text-brand-600">
            {shows[r.show_slug]} · {r.season_label}
          </p>
          <h2 className="break-words text-xl font-semibold">{r.title}</h2>
          {mine && (
            <div role="status" className="space-y-2">
              <h3 className="text-lg font-semibold">
                {mine.status === "unfulfilled"
                  ? "Payment received · Vote not counted"
                  : mine.status === "counted"
                    ? "Vote counted"
                    : mine.status === "pending"
                      ? mine.method === "Monime"
                        ? "Awaiting Monime confirmation"
                        : "Payment under review"
                      : mine.status === "refunded"
                        ? "Vote refunded"
                        : mine.method === "Monime"
                          ? "Checkout closed"
                          : "Payment reference rejected"}
              </h3>
              <p>
                {c?.name} · {feeLabel(r.fee, r.currency)}{" "}
                {mine.reference && " · " + mine.reference}
              </p>
              {mine.status === "pending" && mine.method === "Monime" && (
                <Link href="/dashboard/payments" className="underline">
                  Check payment status
                </Link>
              )}
              {mine.status === "pending" && mine.method !== "Monime" && (
                <p>Staff will check your reference before your vote counts.</p>
              )}
              {mine.status === "counted" && <ShareRound id={r.id} />}
            </div>
          )}
          {(!mine || mine.status === "rejected") &&
            (phase(r) === "Open" && c?.photo ? (
              <Confirmation
                mode={
                  r.fee > 0 && r.currency === "SLE"
                    ? await checkoutMode()
                    : null
                }
                key={r.id + c.id}
                round={r}
                choice={c}
              />
            ) : (
              <p>
                {phase(r) === "Open"
                  ? "Select an available contestant on the public ballot."
                  : "Voting is closed or has not started."}
              </p>
            ))}
          <Link
            href={"/vote/" + r.id}
            className="inline-block text-sm font-medium text-brand-600 underline"
          >
            {r.show_results ? "See results" : "View round"}
          </Link>
        </section>
      )}
      <h2 className="mb-3 text-lg font-semibold">Vote history</h2>
      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
        {!history.data.length && (
          <p className="p-6 text-body">Your votes will appear here.</p>
        )}
        {history.data.map((v) => {
          const round = rounds.find((x) => x.id === v.round_id);
          if (!round) return null;
          return (
            <Link
              key={v.round_id}
              href={"/dashboard/votes?round=" + round.id}
              className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-surface-2"
            >
              <div className="min-w-0 break-words">
                <p className="text-xs text-body">
                  {shows[round.show_slug]} · {round.season_label} ·{" "}
                  {sessionTime(v.created_at)}
                </p>
                <p className="mt-1 font-medium">
                  {round.title} ·{" "}
                  {round.choices.find((x) => x.id === v.contestant_id)?.name}
                </p>
              </div>
              <span className="text-sm font-medium text-brand-600 capitalize">
                {v.status === "unfulfilled"
                  ? "Payment needs attention"
                  : v.status === "rejected" && v.method === "Monime"
                    ? "Checkout closed"
                    : v.status}{" "}
                · {feeLabel(round.fee, round.currency)}
              </span>
            </Link>
          );
        })}
      </div>
    </AdminPage>
  );
}
