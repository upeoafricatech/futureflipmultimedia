"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { sessionTime } from "@/lib/programmes";
import {
  statuses,
  busyMinutes,
  filterRecords,
  type VoteRecord,
} from "@/lib/vote-activity";
import { phase, type Round } from "@/lib/voting";
import { updateVoting } from "./actions";
export function Activity({
  records,
  round,
  owner,
}: {
  records: VoteRecord[] | null;
  round: Round;
  owner: boolean;
}) {
  const router = useRouter();
  const [filters, set] = useState({
    q: "",
    source: "",
    artist: "",
    status: "",
  });
  const [page, go] = useState(0);
  const [error, message] = useState("");
  const [busy, start] = useTransition();
  if (!records)
    return <p role="alert">Could not load activity. Refresh to try again.</p>;
  const params = new URLSearchParams({ ...filters, round: round.id });
  const rows = filterRecords(records, params);
  const guests = rows.filter((v) => v.guest).length;
  const flags = busyMinutes(records);
  const current = Math.min(page, Math.max(0, Math.ceil(rows.length / 20) - 1));
  const change = (key: keyof typeof filters, value: string) => {
    set({ ...filters, [key]: value });
    go(0);
  };
  const canCorrect = owner && !round.fee && phase(round) === "Closed";
  return (
    <section className="space-y-4 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Voting activity</h3>
        <AdminBtn variant="ghost" onClick={() => router.refresh()}>
          Refresh
        </AdminBtn>
        {!!rows.length && (
          <a
            href={"/console/voting/export?" + params}
            className="font-medium text-brand-600 underline"
          >
            Export CSV ({rows.length})
          </a>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <input
          aria-label="Search vote records"
          className={inputClass}
          value={filters.q}
          placeholder="Artist, vote ID or receipt"
          onChange={(e) => change("q", e.target.value)}
        />
        <select
          aria-label="Contestant"
          className={inputClass}
          value={filters.artist}
          onChange={(e) => change("artist", e.target.value)}
        >
          <option value="">All contestants</option>
          {round.choices.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Voter type"
          className={inputClass}
          value={filters.source}
          onChange={(e) => change("source", e.target.value)}
        >
          <option value="">All voters</option>
          <option value="member">Members</option>
          <option value="guest">Guests</option>
        </select>
        <select
          aria-label="Vote status"
          className={inputClass}
          value={filters.status}
          onChange={(e) => change("status", e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <dl className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {Object.entries({
          Members: rows.length - guests,
          Guests: guests,
          Counted: rows.filter((v) => v.status === "counted").length,
          Pending: rows.filter((v) => v.status === "pending").length,
        }).map(([label, n]) => (
          <div key={label} className="rounded-lg bg-surface-2 p-3">
            <dt className="text-sm">{label}</dt>
            <dd className="text-2xl font-semibold">{n}</dd>
          </div>
        ))}
      </dl>
      {flags.size > 0 && (
        <p className="text-sm">
          High activity marks minutes with at least 10 submissions across this
          round. Review only. No votes are excluded automatically.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {!rows.length && <p>No votes match this view.</p>}
      <ul className="divide-y divide-line">
        {rows.slice(current * 20, current * 20 + 20).map((v) => (
          <li
            key={v.id}
            className="flex flex-wrap items-center gap-3 py-3 text-sm wrap-anywhere"
          >
            <div className="min-w-0 flex-auto">
              <strong>{v.artist}</strong> · {v.guest ? "Guest" : "Member"}
              <p>
                {sessionTime(v.created_at)} · {v.id.slice(0, 8)}
              </p>
              {flags.has(v.created_at.slice(0, 16)) && (
                <strong className="text-brand-600">High activity</strong>
              )}
            </div>
            <div>
              <p className="font-semibold capitalize">{v.status}</p>
              {v.method ?? "Free"} {v.code}
            </div>
            {canCorrect &&
              (v.status === "counted" || v.status === "rejected") && (
                <AdminBtn
                  disabled={busy}
                  variant="ghost"
                  onClick={() => {
                    const restore = v.status === "rejected";
                    if (
                      window.confirm(
                        (restore ? "Restore" : "Exclude") +
                          " this vote for " +
                          v.artist +
                          "? This change will be logged.",
                      )
                    )
                      start(async () => {
                        try {
                          message(
                            await updateVoting({
                              kind: "correct",
                              args: { p_id: v.id, p_count: restore },
                            }),
                          );
                        } catch {
                          message("Refresh to check this vote.");
                        }
                      });
                  }}
                >
                  {v.status === "counted" ? "Exclude" : "Restore"}
                </AdminBtn>
              )}
          </li>
        ))}
      </ul>
      {rows.length > 20 && (
        <div className="flex flex-wrap gap-3">
          <AdminBtn disabled={!current} onClick={() => go(current - 1)}>
            Previous
          </AdminBtn>
          <AdminBtn
            disabled={(current + 1) * 20 >= rows.length}
            onClick={() => go(current + 1)}
          >
            Next
          </AdminBtn>
        </div>
      )}
    </section>
  );
}
