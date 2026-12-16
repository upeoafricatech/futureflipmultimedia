"use client";
import { useState } from "react";
import { Plus, Pencil, Trash2, MicVocal, Music2 } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { FileField } from "@/components/admin/FileField";
import { Thumb } from "@/components/admin/studio/Thumb";
import { publicMediaUrl } from "@/lib/constants";
import type { Contestant } from "@/lib/programmes";
import type { ShowSlug } from "@/lib/shows/schema";
import { cn } from "@/lib/utils";
import { saveProgramme } from "../programmes";
import {
  Filter,
  GuidedForm,
  panel,
  pill,
  useMutation,
} from "../editor-controls";

type Season = { slug: ShowSlug; id: string; label: string; live: boolean };
const names = { "rap-rampage": "Rap Rampage", "dance-plus": "Dance Plus" };
export function Roster({
  seasons,
  contestants,
  selected,
  initialSeason,
  applicant,
}: {
  applicant?: string;
  selected?: string;
  initialSeason?: Season;
  seasons: Season[];
  contestants: Contestant[];
}) {
  const initial = contestants.find((c) => c.id === selected);
  const [show, select] = useState<ShowSlug>(
    initial?.show_slug ?? initialSeason?.slug ?? "rap-rampage",
  );
  const [season, setSeason] = useState(initialSeason?.id ?? "");
  const [query, search] = useState("");
  const [editing, edit] = useState<Contestant | null | undefined>(
    initial ?? (applicant ? null : undefined),
  );
  const [photo, pick] = useState(initial?.photo_src ?? "");
  const [assigned, assign] = useState(
    initial?.season_id ?? initialSeason?.id ?? "",
  );
  const { busy, run, error } = useMutation();
  const options = seasons.filter((s) => s.slug === show);
  const list = contestants.filter(
    (c) =>
      c.show_slug === show &&
      (!season || c.season_id === season) &&
      c.stage_name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open(c: Contestant | null) {
    edit(c);
    pick(c?.photo_src ?? "");
    assign(c?.season_id || season || "");
    window.scrollTo(0, 0);
  }
  function close() {
    edit(undefined);
  }
  if (editing !== undefined)
    return (
      <GuidedForm
        title={editing ? "Edit contestant" : "Add contestant"}
        steps={["Profile", "Media", "Publish"]}
        issues={["", !photo && "Add a portrait before continuing."]}
        busy={busy}
        error={error}
        cancel={close}
        label="Save contestant"
        onSave={(f) => {
          const values = {
            ...Object.fromEntries(f),
            show_slug: show,
            season_id: assigned,
            photo_src: photo,
            sort_order: Number(f.get("sort_order")),
            published: f.has("published"),
            consent: f.has("consent"),
          };
          run(
            () =>
              saveProgramme({ kind: "contestant", values, record: editing }),
            () => {
              select(seasons.find((s) => s.id === assigned)!.slug);
              setSeason(assigned);
              search("");
              close();
            },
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
                select(e.target.value as ShowSlug);
                assign("");
                setSeason("");
              }}
            >
              {Object.entries(names).map(([slug, title]) => (
                <option key={slug} value={slug}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Season
            <select
              className={inputClass}
              required
              value={assigned}
              onChange={(e) => assign(e.target.value)}
            >
              <option value="">Choose a season</option>
              {options.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                  {s.live ? "" : " · Off page"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Stage name
            <input
              name="stage_name"
              className={inputClass}
              required
              maxLength={100}
              defaultValue={editing?.stage_name ?? applicant}
            />
          </label>
          <label>
            Act type
            <select
              key={show}
              className={inputClass}
              name="act_type"
              defaultValue={editing?.act_type}
            >
              {(show === "dance-plus"
                ? ["Solo dancer", "Team"]
                : ["Rapper", "Group"]
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="col-span-full">
            Biography
            <textarea
              name="bio"
              required
              maxLength={2500}
              rows={4}
              className={inputClass}
              defaultValue={editing?.bio}
            />
            <span className="text-xs font-normal text-muted">
              Keep phone numbers, school names and addresses private.
            </span>
          </label>
        </>
        <>
          <div className="col-span-full">
            <FileField
              label="Portrait"
              value={photo}
              accept="image/jpeg,image/png,image/webp,image/avif"
              folder="contestants"
              hint="Public media library. Obtain permission before uploading."
              onChange={(v) => pick(publicMediaUrl(v) || "")}
            />
          </div>
          <label>
            Image description
            <input
              name="photo_alt"
              required
              maxLength={300}
              className={inputClass}
              defaultValue={editing?.photo_alt}
            />
          </label>
          <label className="col-span-full">
            Performance link (optional)
            <input
              type="url"
              name="video_url"
              className={inputClass}
              defaultValue={editing?.video_url}
            />
          </label>
        </>
        <>
          <label>
            Display order
            <input
              type="number"
              min="0"
              max="99999"
              name="sort_order"
              required
              className={inputClass}
              defaultValue={editing?.sort_order ?? 0}
            />
          </label>
          <label className="col-span-full grid-cols-[auto_1fr]">
            <input
              type="checkbox"
              name="consent"
              defaultChecked={editing?.consent}
              className="size-5 accent-brand-500"
            />
            Consent recorded, including guardian consent for anyone under 18
          </label>
          <label className="col-span-full grid-cols-[auto_1fr]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={editing?.published}
              className="size-5 accent-brand-500"
            />
            Show publicly when this season is on the page
          </label>
        </>
      </GuidedForm>
    );
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4">
          {(["rap-rampage", "dance-plus"] as const).map((slug) => {
            const Icon = slug === "dance-plus" ? Music2 : MicVocal;
            return (
              <button
                key={slug}
                aria-pressed={show === slug}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 border-b-2 text-sm font-semibold",
                  show === slug
                    ? "border-brand-500 text-brand-600"
                    : "border-transparent text-body",
                )}
                onClick={() => {
                  select(slug);
                  setSeason("");
                  search("");
                }}
              >
                <Icon size={17} />
                {names[slug]}
              </button>
            );
          })}
        </div>
        <AdminBtn icon={<Plus />} className="h-11" onClick={() => open(null)}>
          Add contestant
        </AdminBtn>
      </div>
      <div className={panel}>
        <div className="grid items-center gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_15rem]">
          <Filter value={query} onChange={search} label="Search stage names" />
          <select
            aria-label="Filter season"
            className={inputClass}
            value={season}
            onChange={(e) => setSeason(e.target.value)}
          >
            <option value="">All seasons</option>
            {options.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p role="alert" className="p-4 text-red-700">
            {error}
          </p>
        )}
        {!list.length && (
          <div className="p-5">
            <h2 className="text-lg font-semibold">
              {query ? "No matching contestants" : names[show] + " seasons"}
            </h2>
            <p className="mt-2 text-sm text-body">
              {query
                ? "Try another stage name."
                : "Choose a season to add a contestant. Record consent before publishing."}
            </p>
            {!query &&
              options
                .filter((o) => !season || o.id === season)
                .map((o) => (
                  <div
                    key={o.id}
                    className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
                  >
                    <div>
                      <p className="font-semibold">{o.label}</p>
                      <p className="text-sm text-body">
                        {o.live ? "Published season" : "Off page"} · No
                        contestants
                      </p>
                    </div>
                    <AdminBtn
                      variant="ghost"
                      className="h-11"
                      onClick={() => {
                        open(null);
                        assign(o.id);
                      }}
                    >
                      Add to season
                    </AdminBtn>
                  </div>
                ))}
            {!query && !options.length && (
              <AdminBtn href="/console/shows">Manage seasons</AdminBtn>
            )}
          </div>
        )}
        {list.map((c) => {
          const s = options.find((o) => o.id === c.season_id);
          return (
            <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
              <Thumb src={c.photo_src} className="h-16 w-14" />
              <div className="min-w-32 flex-1">
                <h3 className="break-words font-semibold">{c.stage_name}</h3>
                <p className="text-sm text-body">
                  {s?.label} · {c.act_type}
                </p>
              </div>
              <span className={pill}>
                {!c.published ? "Draft" : s?.live ? "Published" : "Off page"}
              </span>
              <div className="flex gap-2">
                <AdminBtn
                  icon={<Pencil />}
                  variant="ghost"
                  onClick={() => open(c)}
                >
                  Edit
                </AdminBtn>
                <button
                  aria-label={"Remove " + c.stage_name}
                  disabled={busy}
                  className="grid size-10 place-items-center text-muted hover:text-red-700"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Remove " +
                          c.stage_name +
                          " from this season and delete the profile?",
                      )
                    )
                      run(() => saveProgramme({ kind: "remove", record: c }));
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
