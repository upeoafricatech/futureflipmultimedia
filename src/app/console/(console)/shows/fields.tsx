import { useState } from "react";
import { ChevronDown, ArrowDown, ArrowUp, Trash2, Plus } from "lucide-react";
import { FileField } from "@/components/admin/FileField";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { publicMediaUrl } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type FieldsData = {
  [key: string]: string | boolean | FieldsData | FieldsData[];
};
type Props = {
  data: FieldsData;
  dance: boolean;
  onChange: (next: FieldsData) => void;
};
const labels: Record<string, string> = {
  seoDescription: "Preview description",
  alt: "Image description",
  imageAlt: "Image description",
  photoAlt: "Photo description",
  artworkSrc: "Artwork",
  imageSrc: "Hero image",
  src: "Image",
  photoSrc: "Portrait",
  href: "Destination",
  cta: "Button label",
  primary: "Primary button",
  secondary: "Secondary button",
  primaryLabel: "Primary button text",
  secondaryLabel: "Secondary button text",
  pull: "Headline",
  support: "Introduction",
  items: "Impact stories",
  accent: "Highlight in gold",
  pending: "Champion to be announced",
  season: "Champion subtitle",
  before: "Lead-in",
  videoId: "YouTube video ID",
  youtube: "YouTube",
  tiktok: "TikTok",
  audiomack: "Audiomack",
  videoUrl: "Performance URL (optional)",
  mark: "Initials (optional)",
  consent: "Consent recorded, including guardian consent for minors",
  published: "Include on the public page",
  when: "Period",
  songsNote: "Note when no songs are listed (optional)",
  prize: "Prize description",
  feature: "Featured link",
  startsOn: "Start date (optional)",
  endsOn: "End date (optional)",
};
function label(key: string) {
  return (
    labels[key] ||
    key[0].toUpperCase() +
      key.slice(1).replace(/[A-Z]/g, (c) => " " + c.toLowerCase())
  );
}
const choices: Record<string, string[]> = {
  actType: ["Solo dancer", "Team"],
  platform: ["YouTube", "Audiomack", "TikTok", "Facebook"],
};
const photo = { src: "", alt: "" };
const templates: Record<string, FieldsData> = {
  photos: photo,
  studioPhotos: photo,
  facts: { value: "", label: "", accent: false },
  achievements: { title: "", body: "", image: "", imageAlt: "" },
  songs: { title: "", detail: "" },
  links: { label: "", href: "" },
  members: { name: "", role: "", mark: "", image: "" },
  releases: { platform: "YouTube", title: "", href: "", cta: "" },
  videos: { title: "", videoId: "" },
  stages: { title: "", when: "", detail: "", startsOn: "", endsOn: "" },
};
const danceSeason = {
  label: "",
  description: "",
  prizeLabel: "Winning prize",
  prizeAmount: "To be announced",
  prizeNote: "To be announced",
  stages: [templates.stages],
  contestantsTitle: "Meet the contestants",
};
const rapSeason = {
  label: "",
  pending: true,
  name: "To be announced",
  season: "Champion to be announced",
  bio: "To be announced",
  photos: [],
  songs: [],
  songsNote: "",
  links: [],
};

export function Fields({
  data,
  dance,
  onChange,
  grouped,
}: Props & { grouped?: boolean }) {
  if (!grouped && "seoDescription" in data) {
    const groups = [
      ["Page introduction", ["title", "description"]],
      ["Artwork", ["imageSrc", "imageAlt"]],
      ["Buttons", ["primaryLabel", "secondaryLabel"]],
      ["Channel links", ["youtube", "audiomack"]],
      ["Search & sharing", ["seoDescription"]],
    ] as const;
    return (
      <div className="divide-y divide-line">
        {groups.map(([heading, keys]) => {
          const fields = Object.fromEntries(
            keys.filter((k) => k in data).map((k) => [k, data[k]]),
          );
          return Object.keys(fields).length ? (
            <section
              key={heading}
              className="space-y-4 py-6 first:pt-0 last:pb-0"
            >
              <h3 className="text-base font-semibold text-ink-900">
                {heading}
              </h3>
              <Fields
                grouped
                data={fields}
                dance={dance}
                onChange={(values) => onChange({ ...data, ...values })}
              />
            </section>
          ) : null;
        })}
      </div>
    );
  }
  return (
    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
      {Object.entries(data).map(([key, value]) => {
        if (key === "seasonId") return null;
        const change = (v: FieldsData[string]) =>
          onChange({ ...data, [key]: v });
        if (Array.isArray(value))
          return (
            <Rows
              key={key}
              name={key}
              rows={value}
              dance={dance}
              update={change}
            />
          );
        if (typeof value === "object")
          return (
            <div
              className="col-span-full min-w-0 border-t border-line pt-4"
              key={key}
            >
              <h3 className="mb-3 font-semibold">{label(key)}</h3>
              <Fields data={value} dance={dance} onChange={change} />
            </div>
          );
        if (typeof value === "boolean")
          return (
            <label
              key={key}
              className="col-span-full flex min-h-10 items-center gap-3 text-sm font-medium"
            >
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-brand-500"
                checked={value}
                onChange={(e) => change(e.target.checked)}
              />
              {label(key)}
            </label>
          );
        if (
          ["src", "image", "artworkSrc", "photoSrc", "imageSrc"].includes(key)
        )
          return (
            <div key={key} className="col-span-full min-w-0">
              <FileField
                label={label(key)}
                value={value}
                hint={
                  key === "photoSrc"
                    ? "Uploads are public. Obtain permission before uploading."
                    : undefined
                }
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                folder={dance ? "dance-plus" : "rap-rampage"}
                onChange={(path) =>
                  change(path ? (publicMediaUrl(path) ?? "") : "")
                }
              />
            </div>
          );
        const long = [
          "body",
          "description",
          "background",
          "introduction",
          "support",
          "studioLead",
          "detail",
          "prize",
          "seoDescription",
          "bio",
        ].includes(key);
        const full =
          long ||
          [
            "title",
            "href",
            "pull",
            "imageAlt",
            "photoAlt",
            "alt",
            "songsNote",
            "videoUrl",
          ].includes(key);
        return (
          <label
            key={key}
            className={cn(
              "grid min-w-0 content-start gap-1.5 text-sm font-medium",
              full && "col-span-full",
            )}
          >
            {label(key)}
            {choices[key] ? (
              <select
                className={inputClass}
                value={value}
                onChange={(e) => change(e.target.value)}
              >
                {choices[key].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            ) : long ? (
              <textarea
                aria-label={label(key)}
                className={inputClass}
                rows={key === "bio" ? 6 : 3}
                value={value}
                onChange={(e) => change(e.target.value)}
              />
            ) : (
              <input
                type={["startsOn", "endsOn"].includes(key) ? "date" : "text"}
                className={inputClass}
                value={value}
                onChange={(e) => change(e.target.value)}
              />
            )}
            {(["introduction", "background"].includes(key) ||
              (key === "description" && "facebook" in data)) && (
              <span className="text-xs font-normal text-muted">
                Wrap words in ** to underline them.
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

function Rows({
  name,
  rows,
  dance,
  update,
}: {
  name: string;
  rows: FieldsData[];
  dance: boolean;
  update: (rows: FieldsData[]) => void;
}) {
  const [open, expand] = useState<number | null>(null);
  const template =
    name === "seasons" ? (dance ? danceSeason : rapSeason) : templates[name];
  const fixed = name === "items";
  const required = ["seasons", "stages", "studioPhotos", "facts"].includes(
    name,
  );
  const singular =
    name === "studioPhotos"
      ? "studio photo"
      : name === "items"
        ? "story"
        : name.slice(0, -1);
  const controls =
    "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-body hover:bg-surface-3 disabled:opacity-30";
  function move(index: number, to: number) {
    const copy = [...rows];
    copy.splice(to, 0, ...copy.splice(index, 1));
    expand(open === index ? to : open === to ? index : open);
    update(copy);
  }
  return (
    <div className="col-span-full grid min-w-0 grid-cols-1 gap-2">
      <h3 className="font-semibold">
        {label(name)}{" "}
        <span className="text-sm font-normal text-muted">({rows.length})</span>
      </h3>
      {name === "seasons" && (
        <p className="mb-2 text-xs text-body">
          {dance
            ? "Only the first season appears on Dance Plus."
            : "All seasons are public. Keep champions pending until results are final."}
        </p>
      )}
      {name === "videos" && (
        <p className="text-xs text-body">
          Leave empty to use the YouTube feed.
        </p>
      )}

      {rows.map((row, i) => {
        const title = String(
          row.stageName ||
            row.label ||
            row.title ||
            row.name ||
            row.alt ||
            row.value ||
            label(singular),
        );
        return (
          <div key={i} className="min-w-0 rounded-lg border border-line">
            <div className="flex min-h-12 items-center gap-0.5 rounded-lg bg-surface-2 px-1">
              <button
                type="button"
                aria-expanded={open === i}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-1.5 px-1 text-left text-sm font-medium"
                onClick={() => expand(open === i ? null : i)}
              >
                <ChevronDown
                  size={16}
                  className={cn("shrink-0", open === i && "rotate-180")}
                />
                <span className="truncate">{title}</span>
                {name === "seasons" && dance && i === 0 && (
                  <span
                    className="hidden text-xs text-brand-600 sm:inline"
                    aria-hidden
                  >
                    Current
                  </span>
                )}
              </button>
              <button
                type="button"
                className={controls}
                aria-label={"Move " + title + " up"}
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                className={controls}
                aria-label={"Move " + title + " down"}
                disabled={i === rows.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown size={16} />
              </button>
              {!fixed && (
                <button
                  type="button"
                  className={controls}
                  disabled={required && rows.length === 1}
                  aria-label={"Remove " + title}
                  onClick={() => {
                    if (window.confirm("Remove " + title + "?")) {
                      expand(null);
                      update(rows.filter((_, n) => n !== i));
                    }
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            {open === i && (
              <div className="min-w-0 p-2.5 sm:p-4">
                <Fields
                  data={row}
                  dance={dance}
                  onChange={(v) =>
                    update(rows.map((r, n) => (n === i ? v : r)))
                  }
                />
              </div>
            )}
          </div>
        );
      })}
      {!fixed && (
        <AdminBtn
          className="mt-1 h-10 justify-self-start"
          variant="ghost"
          icon={<Plus />}
          onClick={() => {
            expand(rows.length);
            update([
              ...rows,
              name === "seasons"
                ? { ...template, seasonId: crypto.randomUUID() }
                : template,
            ]);
          }}
        >
          Add {singular}
        </AdminBtn>
      )}
    </div>
  );
}
