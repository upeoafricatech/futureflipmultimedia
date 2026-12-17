"use client";
import { Activity } from "./activity";
import type { VoteRecord } from "@/lib/vote-activity";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { useState } from "react";
import { Plus, Vote, ArrowUpRight } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { Thumb } from "@/components/admin/studio/Thumb";
import { feeLabel, sessionTime, type Contestant } from "@/lib/programmes";
import { phase, shows, standings, type Ballot, type Round } from "@/lib/voting";
import {
  Filter,
  GuidedForm,
  panel,
  pill,
  useMutation,
} from "../editor-controls";
import { updateVoting } from "./actions";

type Options = {
  seasons: { id: string; label: string; live: boolean; slug: string }[];
  people: Pick<
    Contestant,
    "id" | "show_slug" | "season_id" | "stage_name" | "photo_src" | "act_type"
  >[];
};
type Payment = Pick<
  Ballot,
  "id" | "created_at" | "reference" | "method" | "round_id" | "contestant_id"
>;
export function Voting({
  rounds,
  payments,
  initial: selected,
  owner,
  records,
  reviewer,
  ...options
}: Options & {
  rounds: Round[];
  payments: Payment[];
  initial?: string;
  owner: boolean;
  records: VoteRecord[] | null;
  reviewer: boolean;
}) {
  const [initial, setInitial] = useState<Options["seasons"][number]>();
  const [editing, edit] = useState<Round | null | undefined>();
  const [show, filter] = useState("");
  const [query, search] = useState("");
  const [season, setSeason] = useState("");
  const list = rounds.filter(
    (r) =>
      (!season || r.season_id === season) &&
      (!show || r.show_slug === show) &&
      [r.title, r.season_label]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (editing !== undefined)
    return (
      <Editor
        item={editing}
        initial={initial}
        {...options}
        close={() => {
          edit(undefined);
          setInitial(undefined);
          filter("");
          setSeason("");
          search("");
        }}
      />
    );
  return (
    <div className="space-y-4">
      <div className="grid items-center gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_10rem_10rem_auto]">
        <Filter
          label="Search rounds or seasons"
          value={query}
          onChange={search}
        />
        <select
          aria-label="Show"
          value={show}
          onChange={(e) => {
            filter(e.target.value);
            setSeason("");
          }}
          className={inputClass}
        >
          <option value="">Both shows</option>
          {Object.entries(shows).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Season"
          className={inputClass}
          value={season}
          onChange={(e) => setSeason(e.target.value)}
        >
          <option value="">All seasons</option>
          {[
            ...new Map(
              rounds
                .filter((r) => !show || r.show_slug === show)
                .map((r) => [r.season_id, r.season_label]),
            ),
          ].map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <AdminBtn className="h-11" icon={<Plus />} onClick={() => edit(null)}>
          Create round
        </AdminBtn>
      </div>
      {!list.length && (
        <div className={panel + " p-5"}>
          <div className="pb-4">
            <Vote className="mb-3 size-6 text-brand-600" />
            <h2 className="text-xl font-semibold">
              {rounds.length ? "No matching rounds" : "No voting rounds yet"}
            </h2>
            <p className="mt-2 text-sm text-body">
              {rounds.length
                ? "Try another search."
                : "Publish at least two contestants in the same season to create a ballot."}
            </p>
          </div>
          {!rounds.length &&
            options.seasons
              .filter((s) => s.live && (!show || s.slug === show))
              .map((s) => {
                const eligible = options.people.filter(
                  (p) => p.show_slug === s.slug && p.season_id === s.id,
                );
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 last:pb-0"
                  >
                    <div>
                      <p className="text-sm text-brand-600">
                        {shows[s.slug as keyof typeof shows]}
                      </p>
                      <p className="font-semibold">{s.label}</p>
                      <p className="text-sm text-body">
                        {eligible.length} eligible ·{" "}
                        {eligible.length >= 2
                          ? "Ready to vote"
                          : 2 - eligible.length + " more needed"}
                      </p>
                    </div>
                    {eligible.length >= 2 ? (
                      <AdminBtn
                        onClick={() => {
                          setInitial(s);
                          edit(null);
                        }}
                      >
                        Set up round
                      </AdminBtn>
                    ) : (
                      <AdminBtn
                        variant="ghost"
                        href={"/console/contestants?season=" + s.id}
                      >
                        Manage contestants
                      </AdminBtn>
                    )}
                  </div>
                );
              })}
        </div>
      )}
      {list.map((r) => {
        const pending = payments.filter((v) => v.round_id === r.id);
        const active = selected === r.id;
        return (
          <article id={r.id} key={r.id} className={panel}>
            <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
              <div className="min-w-40 flex-1">
                <p className="text-xs font-medium text-brand-600">
                  {shows[r.show_slug]} · {r.season_label}
                </p>
                <h2 className="mt-1 break-words text-xl font-semibold">
                  {r.title}
                </h2>
                <p className="mt-1 text-sm text-body">
                  {r.choices.length} contestants · {feeLabel(r.fee, r.currency)}{" "}
                  · {standings(r.choices).total} counted
                </p>
              </div>
              <div className="text-sm text-body">
                <span className={pill}>{phase(r)}</span>
                <p className="mt-1">
                  {phase(r) === "Scheduled"
                    ? "Opens " + sessionTime(r.opens_at)
                    : (phase(r) === "Open" ? "Closes " : "Closed ") +
                      sessionTime(r.closes_at)}
                </p>
              </div>
              <AdminBtn
                variant={pending.length ? "primary" : "ghost"}
                href={
                  active
                    ? "/console/voting"
                    : "/console/voting?round=" + r.id + "#" + r.id
                }
              >
                {active
                  ? "Close details"
                  : pending.length
                    ? "Review payments (" + pending.length + ")"
                    : "Manage round"}
              </AdminBtn>
            </div>
            {active && (
              <>
                <Details
                  round={r}
                  pending={pending}
                  reviewer={reviewer}
                  edit={() => {
                    edit(r);
                    window.scrollTo(0, 0);
                  }}
                />
                <div className="p-4">
                  <Activity
                    key={r.id}
                    round={r}
                    owner={owner}
                    records={records}
                  />
                </div>
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}
function Details({
  round: r,
  pending,
  reviewer,
  edit,
}: {
  round: Round;
  pending: Payment[];
  reviewer: boolean;
  edit: () => void;
}) {
  const { busy, error, run } = useMutation();
  const { ranked, total, leaders } = standings(r.choices);
  const status = phase(r);
  function manage(action: string, prompt: string) {
    if (window.confirm(prompt))
      run(() =>
        updateVoting({
          kind: "manage",
          args: { p_id: r.id, p_revision: r.revision, p_action: action },
        }),
      );
  }
  return (
    <div className="space-y-5 p-4 sm:p-5">
      <p className="text-sm text-body">
        {sessionTime(r.opens_at)} – {sessionTime(r.closes_at)}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {["Draft", "Scheduled"].includes(status) && (
          <AdminBtn disabled={busy} onClick={edit}>
            Edit round
          </AdminBtn>
        )}
        {status === "Draft" && (
          <AdminBtn
            variant="danger"
            disabled={busy}
            onClick={() => manage("delete", "Delete this draft?")}
          >
            Delete draft
          </AdminBtn>
        )}
        {status === "Open" && (
          <AdminBtn
            variant="danger"
            disabled={busy}
            onClick={() =>
              manage("close", "End voting now? This cannot be reopened.")
            }
          >
            Close voting
          </AdminBtn>
        )}
        {status === "Closed" && (
          <AdminBtn
            disabled={busy || !!pending.length}
            onClick={() =>
              manage(
                "results",
                "Release final vote counts publicly? This is permanent.",
              )
            }
          >
            Publish results
          </AdminBtn>
        )}
        {r.published && (
          <a
            className="inline-flex min-h-10 items-center gap-1 px-2 text-sm font-medium text-brand-600"
            target="_blank"
            rel="noopener noreferrer"
            href={"/vote/" + r.id}
          >
            Public page <ArrowUpRight size={15} />
          </a>
        )}
      </div>
      {error && (
        <p className="text-red-700" role="alert">
          {error}
        </p>
      )}
      {pending.length > 0 && (
        <div>
          <h3 className="font-semibold">Payment review</h3>
          <p className="my-2 text-sm text-body">
            Check the amount and reference against your payment records. Only
            verified votes count.
          </p>
          {pending.map((p) => (
            <div
              className="flex flex-wrap items-center gap-3 border-t border-line py-3"
              key={p.id}
            >
              <div className="min-w-40 flex-1 break-words text-sm">
                <p className="font-semibold">
                  {p.method && <PaymentMethod method={p.method} />} ·{" "}
                  {feeLabel(r.fee, r.currency)} · {p.reference}
                </p>
                {sessionTime(p.created_at)} ·{" "}
                {r.choices.find((c) => c.id === p.contestant_id)?.name}
              </div>
              {p.method === "Monime" || p.method === "Orange Web" ? (
                <span className="text-sm text-body">Awaiting payment</span>
              ) : (
                reviewer && (
                  <AdminBtn href={"/console/payments?source=" + p.id}>
                    Review payment
                  </AdminBtn>
                )
              )}
            </div>
          ))}
        </div>
      )}
      <h3 className="font-semibold">
        {r.show_results ? "Published results" : "Private tally"} · {total}{" "}
        {total === 1 ? "vote" : "votes"}{" "}
      </h3>
      {ranked.map((c) => (
        <div key={c.id} className="flex items-center gap-3">
          <Thumb src={c.photo} className="size-10" />
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex justify-between gap-3 text-sm font-medium">
              <span className="break-words">
                {c.name}{" "}
                {r.show_results &&
                  leaders.includes(c) &&
                  (leaders.length > 1 ? " · Tied" : " · Most votes")}
              </span>
              <span>
                {c.total} · {Math.round((100 * (c.total ?? 0)) / (total || 1))}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full bg-brand-500"
                style={{ width: ((c.total ?? 0) / (total || 1)) * 100 + "%" }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
function Editor({
  initial,
  item,
  close,
  seasons,
  people,
}: Options & {
  initial?: Options["seasons"][number];
  item: Round | null;
  close: () => void;
}) {
  const [show, setShow] = useState<string>(
    item?.show_slug ?? initial?.slug ?? "rap-rampage",
  );
  const [season, setSeason] = useState(item?.season_id ?? initial?.id ?? "");
  const [paid, setPaid] = useState(!!item?.fee);
  const [publish, setPublish] = useState(!!item?.published);
  const [choices, setChoices] = useState(item?.choices.map((c) => c.id) ?? []);
  const { busy, error, run } = useMutation();
  const roster = people.filter(
    (p) => p.show_slug === show && p.season_id === season,
  );
  const ids = roster.filter((c) => choices.includes(c.id)).map((c) => c.id);
  const live = seasons.find((s) => s.id === season)?.live;
  return (
    <GuidedForm
      title={item ? "Edit round" : "Create voting round"}
      steps={["Round", "Lineup", "Pricing", "Schedule"]}
      issues={[
        "",
        (!live && "Publish this season first.") ||
          (ids.length < 2 && "Select at least two contestants."),
      ]}
      busy={busy}
      cancel={close}
      label={publish ? "Publish round" : "Save draft"}
      error={error}
      onSave={(f) => {
        if (
          publish &&
          !window.confirm(
            "Publish this round? The lineup, price and dates lock when voting starts.",
          )
        )
          return;
        run(
          () =>
            updateVoting({
              kind: "save",
              args: {
                p_id: item?.id ?? null,
                p_revision: item?.revision ?? 0,
                p_title: f.get("title"),
                p_show: show,
                p_season: season,
                p_publish: publish,
                p_choices: ids,
                p_opens: new Date(f.get("opens") + "Z").toISOString(),
                p_closes: new Date(f.get("closes") + "Z").toISOString(),
                p_fee: paid ? Number(f.get("fee")) : 0,
                p_currency: paid ? f.get("currency") : "SLE",
                p_instructions: paid ? f.get("instructions") : "",
              },
            }),
          close,
        );
      }}
    >
      <>
        <label>
          Show
          <select
            className={inputClass}
            value={show}
            onChange={(e) => {
              setShow(e.target.value);
              setSeason("");
              setChoices([]);
            }}
          >
            {Object.entries(shows).map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Season
          <select
            required
            className={inputClass}
            value={season}
            onChange={(e) => {
              setSeason(e.target.value);
              setChoices([]);
            }}
          >
            <option value="">Choose a season</option>
            {seasons
              .filter((s) => s.slug === show)
              .map((s) => (
                <option value={s.id} key={s.id}>
                  {s.label}
                  {s.live ? "" : " · Off page"}
                </option>
              ))}
          </select>
        </label>
        <label className="col-span-full">
          Round title
          <input
            className={inputClass}
            required
            name="title"
            maxLength={120}
            defaultValue={item?.title}
          />
        </label>
      </>
      <>
        <div className="col-span-full">
          <h3 className="text-lg font-semibold">
            Contestants · {ids.length} selected
          </h3>
          <p className="my-2 text-xs font-normal text-body">
            {!season
              ? "Choose a season to load its lineup."
              : roster.length < 2
                ? "Publish at least two contestants in this season."
                : !live
                  ? "Publish the season on its show page before publishing this ballot."
                  : "Select at least two contestants."}
          </p>
          <div className="grid gap-2 lg:grid-cols-2">
            {roster.map((c) => (
              <label
                key={c.id}
                className="cursor-pointer grid-cols-[auto_1fr_auto] items-center rounded-lg border border-line p-3 has-checked:border-brand-500 has-checked:bg-brand-50"
              >
                <Thumb src={c.photo_src} className="size-11" />
                <span className="break-words">
                  {c.stage_name}
                  <span className="block text-xs text-body">{c.act_type}</span>
                </span>
                <input
                  className="size-5 accent-brand-500"
                  type="checkbox"
                  checked={ids.includes(c.id)}
                  onChange={(e) =>
                    setChoices(
                      e.target.checked
                        ? [...ids, c.id]
                        : ids.filter((x) => x !== c.id),
                    )
                  }
                />
              </label>
            ))}
          </div>
        </div>
      </>
      <>
        <label>
          Voting type
          <select
            className={inputClass}
            value={paid ? "paid" : "free"}
            onChange={(e) => setPaid(e.target.value === "paid")}
          >
            <option value="free">Free</option>
            <option value="paid">Paid · Manual verification</option>
          </select>
        </label>
        {paid && (
          <>
            <label>
              Price per vote
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                name="fee"
                className={inputClass}
                defaultValue={item?.fee || ""}
              />
            </label>
            <label>
              Currency code
              <input
                name="currency"
                className={inputClass}
                required
                pattern="[A-Z]{3}"
                placeholder="SLE"
                defaultValue={item?.fee ? item.currency : ""}
              />
            </label>
            <label className="col-span-full">
              Fallback payment instructions
              <textarea
                className={inputClass}
                name="instructions"
                required
                rows={3}
                maxLength={1200}
                defaultValue={
                  item?.instructions ||
                  "Choose a payment method at checkout and follow the instructions shown."
                }
                placeholder="Include the accepted payment methods and recipient details."
              />
            </label>
          </>
        )}
      </>
      <>
        <label>
          Opens (GMT)
          <input
            className={inputClass}
            required
            type="datetime-local"
            name="opens"
            defaultValue={item?.opens_at.slice(0, 16)}
          />
        </label>
        <label>
          Closes (GMT)
          <input
            className={inputClass}
            required
            type="datetime-local"
            name="closes"
            defaultValue={item?.closes_at.slice(0, 16)}
          />
        </label>
        <label>
          Visibility
          <select
            className={inputClass}
            value={publish ? "public" : "draft"}
            onChange={(e) => setPublish(e.target.value === "public")}
          >
            <option value="draft">Draft</option>
            <option value="public">Public · Follow schedule</option>
          </select>
        </label>
      </>
    </GuidedForm>
  );
}
