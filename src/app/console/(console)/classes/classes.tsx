"use client";
import { CourseGoals } from "@/app/dashboard/classes/overview";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Monitor,
  Smartphone,
  ArrowRight,
  Users,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { Modules, LessonFields, details, type ModuleDraft } from "./modules";
import { lessonVideo as videoId } from "@/lib/learning";
import { ImageSlot } from "@/components/admin/blog/ImageSlot";
import { publicMediaUrl } from "@/lib/constants";
import { useState } from "react";
import Link from "next/link";
import { Radio, SquarePlay, Plus, Pencil, FolderOpen } from "lucide-react";
import { masterclassTopics, masterclassTopic } from "@/content/masterclass";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import {
  liveDestination,
  feeLabel,
  sessionTime,
  type Masterclass,
} from "@/lib/programmes";
import { saveClass } from "../programmes";
import {
  Filter,
  GuidedForm,
  panel,
  pill,
  useMutation,
} from "../editor-controls";
type Report = {
  class_id: string;
  confirmed: number;
  started: number;
  completed: number;
  attended: number;
};
function Results({ reports }: { reports: Report[] }) {
  const values = reports.reduce(
    (a, r) => [
      a[0] + r.confirmed,
      a[1] + r.started,
      a[2] + r.completed,
      a[3] + r.attended,
    ],
    [0, 0, 0, 0],
  );
  return (
    <section className="mb-5 rounded-media border border-line bg-paper p-5">
      <h2 className="mb-4 text-lg font-semibold">Learning progress</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          "Confirmed places",
          "Started lessons",
          "Finished curriculum",
          "Attended live",
        ].map((label, i) => {
          const Icon = [Users, BookOpen, GraduationCap, Radio][i];
          const percent = values[0]
            ? Math.round((100 * values[i]) / values[0])
            : 0;
          return (
            <div key={label}>
              <div className="flex items-center gap-2 text-sm text-body">
                <Icon className="shrink-0 text-brand-600" size={17} />
                {label}
              </div>
              <div className="my-2 flex items-baseline gap-2">
                <strong className="text-2xl">{values[i]}</strong>
                {i > 0 && values[0] > 0 && (
                  <span className="text-sm text-body">{percent}%</span>
                )}
              </div>
              <div className="h-1.5 rounded-pill bg-surface-3">
                <div
                  className={
                    "h-full rounded-pill " +
                    (i === 2
                      ? "bg-success"
                      : i === 3
                        ? "bg-mic-gold"
                        : "bg-brand-500")
                  }
                  style={{ width: percent + "%" }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-body">
        Based on confirmed places in the filtered classes. Each learner counts
        once per class.
      </p>
    </section>
  );
}
export function Classes({
  items,
  reports,
  people,
  selected,
}: {
  items: Masterclass[];
  reports?: Report[];
  people: string[];
  selected?: string;
}) {
  const [editing, edit] = useState<Masterclass | null | undefined>(
    selected === "new" ? null : items.find((c) => c.id === selected),
  );
  const [query, search] = useState("");
  const [filter, setFilter] = useState("");
  if (editing !== undefined)
    return (
      <Editor
        item={editing}
        close={() => edit(undefined)}
        locked={!!editing && people.includes(editing.id)}
      />
    );
  const visible = items.filter(
    (c) =>
      (!filter || filter === c.status) &&
      [c.title, masterclassTopic(c.topic)?.title]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      {reports ? (
        <Results
          reports={reports.filter((r) =>
            visible.some((c) => c.id === r.class_id),
          )}
        />
      ) : (
        <p role="alert">Progress report unavailable. Refresh to retry.</p>
      )}
      <div className={panel}>
        <div className="grid items-center gap-3 p-4 md:grid-cols-[minmax(0,1fr)_9rem_auto]">
          <Filter label="Find a masterclass" value={query} onChange={search} />
          <select
            aria-label="Filter status"
            className={inputClass}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {["draft", "open", "closed", "archived"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2">
            {(query || filter) && (
              <AdminBtn
                variant="ghost"
                onClick={() => {
                  search("");
                  setFilter("");
                }}
              >
                Clear
              </AdminBtn>
            )}
            <AdminBtn
              className="h-11"
              icon={<Plus />}
              onClick={() => edit(null)}
            >
              Add masterclass
            </AdminBtn>
          </div>
        </div>
        {visible.length === 0 && (
          <div className="px-5 py-14 text-center">
            <h2 className="text-lg font-semibold">
              {items.length ? "No matching classes" : "No masterclasses yet"}
            </h2>
            <p className="mt-2 text-xs text-body">
              {items.length
                ? "Try another filter."
                : "Add a recording or schedule a live class."}
            </p>
          </div>
        )}
        {visible.map((c) => {
          const Icon = c.format === "live" ? Radio : SquarePlay;
          const report = reports?.find((r) => r.class_id === c.id);
          const enrolled = report?.confirmed ?? 0;
          return (
            <article
              key={c.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 p-4 sm:p-5"
            >
              <Icon className="size-6 text-brand-600" />
              <div className="min-w-0 wrap-anywhere">
                <p className="text-xs text-body">
                  {masterclassTopic(c.topic)?.title} ·{" "}
                  {c.format === "live" ? "Live" : "YouTube"}
                  {c.modules?.length
                    ? " · " +
                      c.modules.length +
                      (c.modules.length === 1 ? " module" : " modules")
                    : ""}
                </p>
                <h2 className="mt-1 break-words text-lg font-semibold">
                  {c.title}
                </h2>
                <p className="text-sm text-body">
                  {sessionTime(c.starts_at)} · {feeLabel(c.fee, c.currency)}
                </p>
              </div>
              <span className={pill}>{c.status}</span>
              {report && (
                <p className="col-span-full text-sm text-body sm:col-start-2 sm:col-end-4">
                  {report.started} started · {report.completed} completed ·{" "}
                  {report.attended} attended live
                </p>
              )}
              <div className="col-span-full mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line pt-2">
                <Link
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-600"
                  href={"/console/classes/" + c.id + "/live"}
                >
                  <Radio size={17} />
                  Live sessions
                </Link>
                <Link
                  href={"/console/enrolments?class=" + c.id}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-brand-600 hover:underline"
                >
                  {reports ? enrolled : "?"}
                  {c.capacity ? " / " + c.capacity : ""} confirmed
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-600"
                  href={"/console/classes/" + c.id + "/materials"}
                >
                  <FolderOpen size={17} />
                  Materials
                </Link>
                <AdminBtn
                  variant="ghost"
                  className="sm:ml-auto"
                  icon={<Pencil />}
                  onClick={() => edit(c)}
                >
                  Edit
                </AdminBtn>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Editor({
  item,
  locked,
  close,
}: {
  item: Masterclass | null;
  locked: boolean;
  close: () => void;
}) {
  const [modules, setModules] = useState<ModuleDraft[]>(() =>
    (item?.modules ?? []).map((m, i) => ({
      key: String(i),
      ...m,
      url: "https://youtu.be/" + m.videoId,
    })),
  );
  const [live, format] = useState(item?.format === "live");
  const info = item?.course_details;
  const [intro, setIntro] = useState<ModuleDraft>({
    key: "intro",
    title: item?.title ?? "",
    ...info?.intro,
    url: item?.format === "recorded" ? item.session_url : "",
  });
  const router = useRouter();
  const [destination, go] = useState("");
  const [phone, resize] = useState(false);
  const [preview, change] = useState({
    teacher: info?.teacher ?? "",
    level: info?.level ?? "",
    summary: item?.summary ?? "",
    outcomes: info?.outcomes ?? "",
    prerequisites: info?.prerequisites ?? "",
    alt: info?.alt ?? "",
  });
  const [cover, setCover] = useState(info?.cover ?? "");
  const [title, setTitle] = useState(item?.title ?? "");
  const [status, setStatus] = useState(item?.status ?? "draft");
  const [fee, setFee] = useState(String(item?.fee || ""));
  const [currency, setCurrency] = useState(item?.currency ?? "SLE");
  const lessons = live ? modules : [intro, ...modules];
  const videos = lessons.map((m) => videoId(m.url));
  const [paid, charge] = useState(!!item?.fee);
  const { error, busy, run } = useMutation();
  return (
    <GuidedForm
      title={item ? "Edit masterclass" : "Add masterclass"}
      steps={["Details", "Lessons", "Pricing", "Access", "Review"]}
      issues={[
        "",
        videos.includes("")
          ? "Enter a valid YouTube link for each lesson."
          : new Set(videos).size !== videos.length
            ? "Use a different video for each lesson."
            : "",
      ]}
      busy={busy}
      error={error}
      cancel={close}
      label={destination ? "Save and continue" : "Save masterclass"}
      onSave={(f) => {
        const values = {
          ...Object.fromEntries(f),
          session_url: live
            ? liveDestination
            : "https://youtu.be/" + videoId(intro.url),
          course_details: {
            ...(live ? { minutes: Number(f.get("minutes")) } : {}),
            teacher: f.get("teacher"),
            level: f.get("level"),
            outcomes: f.get("outcomes"),
            prerequisites: f.get("prerequisites"),
            cover,
            alt: f.get("alt") ?? "",
            ...(!live
              ? {
                  intro: {
                    ...details(intro),
                    id:
                      item?.format === "recorded"
                        ? intro.id
                        : crypto.randomUUID(),
                  },
                }
              : {}),
          },
          modules: modules.map((m) => ({
            ...details(m),
            videoId: videoId(m.url),
          })),
          format: live ? "live" : "recorded",
          fee: locked ? item?.fee : paid ? Number(f.get("fee")) : 0,
          currency: locked ? item?.currency : paid ? f.get("currency") : "SLE",
          capacity: f.get("capacity") ? Number(f.get("capacity")) : null,
          starts_at: live
            ? new Date(f.get("starts_at") + "Z").toISOString()
            : null,
          instructions: paid ? f.get("instructions") : "",
        };
        run(async () => {
          const result = await saveClass({ values, record: item });
          if (typeof result === "string") return result;
          if (destination)
            router.push("/console/classes/" + result.id + "/" + destination);
          else close();
          return "";
        });
      }}
    >
      <>
        <label>
          Class title
          <input
            name="title"
            required
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </label>
        <label>
          Curriculum topic
          <select
            className={inputClass}
            name="topic"
            required
            defaultValue={item?.topic ?? ""}
          >
            <option value="">Choose a topic</option>
            {masterclassTopics.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-full">
          Session description
          <textarea
            name="summary"
            required
            maxLength={2000}
            rows={3}
            value={preview.summary}
            onChange={(e) => change({ ...preview, summary: e.target.value })}
            className={inputClass}
          />
        </label>
        <label>
          Instructor
          <input
            className={inputClass}
            name="teacher"
            maxLength={120}
            value={preview.teacher}
            onChange={(e) => change({ ...preview, teacher: e.target.value })}
          />
        </label>
        <label>
          Skill level
          <input
            className={inputClass}
            name="level"
            maxLength={60}
            value={preview.level}
            onChange={(e) => change({ ...preview, level: e.target.value })}
          />
        </label>
        <label>
          Learning outcomes
          <textarea
            className={inputClass}
            name="outcomes"
            maxLength={1200}
            value={preview.outcomes}
            onChange={(e) => change({ ...preview, outcomes: e.target.value })}
          />
        </label>
        <label>
          Prerequisites
          <textarea
            className={inputClass}
            name="prerequisites"
            maxLength={600}
            value={preview.prerequisites}
            onChange={(e) =>
              change({ ...preview, prerequisites: e.target.value })
            }
          />
        </label>
        <ImageSlot
          label="Class cover"
          value={cover}
          onChange={(path) => setCover(publicMediaUrl(path) ?? "")}
        />
        {cover && (
          <label>
            Cover description
            <input
              required
              className={inputClass}
              name="alt"
              maxLength={200}
              value={preview.alt}
              onChange={(e) => change({ ...preview, alt: e.target.value })}
            />
          </label>
        )}
      </>
      <>
        <label>
          Delivery
          <select
            className={inputClass}
            value={live ? "live" : "recorded"}
            onChange={(e) => format(e.target.value === "live")}
          >
            <option value="recorded">Recorded · YouTube</option>
            <option value="live">Live · Daily</option>
          </select>
        </label>
        {live ? (
          <label>
            Duration in minutes
            <input
              type="number"
              name="minutes"
              min={5}
              max={240}
              required
              defaultValue={info?.minutes ?? 60}
              className={inputClass}
            />
          </label>
        ) : (
          <div className="col-span-full grid gap-3 sm:grid-cols-2">
            <LessonFields
              first
              item={intro}
              update={(patch) => setIntro({ ...intro, ...patch })}
            />
          </div>
        )}
        {live && (
          <label>
            Start in Sierra Leone (GMT)
            <input
              name="starts_at"
              type="datetime-local"
              required
              className={inputClass}
              defaultValue={item?.starts_at?.slice(0, 16)}
            />
          </label>
        )}
        <p className="col-span-full text-xs text-body">
          Confirmed learners get access{" "}
          {live
            ? "inside the dashboard when the host joins at the scheduled start. Manage the call under Live sessions"
            : "after enrolment"}
          .
        </p>
        <Modules items={modules} onChange={setModules} />
        <p className="col-span-full rounded-control bg-brand-50 p-4 text-sm">
          Save this curriculum first, then open Materials in the class list to
          attach files to a lesson or the whole class. Save as a draft to
          prepare everything before opening registration.
        </p>
      </>
      <>
        <label>
          Pricing
          <select
            className={inputClass}
            disabled={locked}
            value={paid ? "paid" : "free"}
            onChange={(e) => charge(e.target.value === "paid")}
          >
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </label>
        {paid && (
          <>
            <label>
              Fee
              <input
                type="number"
                name="fee"
                required
                disabled={locked}
                min="0.01"
                step="0.01"
                className={inputClass}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            </label>
            <label>
              Currency code
              <input
                name="currency"
                className={inputClass}
                required
                disabled={locked}
                pattern="[A-Z]{3}"
                maxLength={3}
                placeholder="SLE"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </label>
            <label className="col-span-full">
              Fallback payment instructions
              <textarea
                name="instructions"
                className={inputClass}
                rows={3}
                maxLength={1200}
                required
                placeholder="Specify the accepted methods, recipient and payment steps."
                defaultValue={
                  item?.instructions ||
                  "Choose a payment method at checkout and follow the instructions shown."
                }
              />
            </label>
          </>
        )}
        {locked && (
          <p className="col-span-full text-sm text-muted">
            Pricing is locked after enrolment.
          </p>
        )}
      </>
      <>
        <label>
          Seat limit (optional)
          <input
            name="capacity"
            type="number"
            min={1}
            className={inputClass}
            placeholder="Unlimited"
            defaultValue={item?.capacity ?? ""}
          />
        </label>
        <label>
          Registration
          <select
            className={inputClass}
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Masterclass["status"])}
          >
            <option value="draft" disabled={locked}>
              Draft
            </option>
            <option value="open">Open registration</option>
            <option value="closed">Closed · Keep student access</option>
            <option value="archived">Archived · End access</option>
          </select>
        </label>
      </>
      <div className="col-span-full space-y-4">
        <p className="text-sm font-semibold text-brand-600">
          {live ? "Live" : "Recorded"} · {paid ? currency + " " + fee : "Free"}{" "}
          · {status}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Student preview</h2>
          <div className="flex rounded-pill bg-surface-3 p-1">
            {[false, true].map((p) => (
              <button
                type="button"
                key={String(p)}
                aria-pressed={phone === p}
                className="flex min-h-11 items-center gap-2 rounded-pill px-3 text-sm aria-pressed:bg-paper aria-pressed:text-brand-700"
                onClick={() => resize(p)}
              >
                {p ? (
                  <>
                    <Smartphone size={16} />
                    Phone
                  </>
                ) : (
                  <>
                    <Monitor size={16} />
                    Desktop
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
        <div
          className={
            "mx-auto space-y-4 overflow-hidden rounded-media border border-line bg-paper p-4 wrap-anywhere " +
            (phone ? "max-w-[375px]" : "")
          }
        >
          <div className="relative min-h-44 overflow-hidden rounded-control bg-night">
            <Image
              unoptimized
              fill
              className="object-cover opacity-50"
              alt={cover ? preview.alt : ""}
              src={cover || "/images/rap-rampage/studio-desk.jpg"}
            />
            <div className="relative bg-linear-to-t from-night to-transparent px-5 pt-20 pb-5 text-paper">
              <h3 className="text-2xl font-semibold">{title}</h3>
              <p>
                {[preview.teacher, preview.level].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <p className="text-body">{preview.summary}</p>
          <CourseGoals {...preview} />
          {lessons.length > 0 && (
            <h3 className="font-semibold">Course outline</h3>
          )}
          <ol className="divide-y divide-line">
            {lessons.map((m, i) => (
              <li
                className="flex items-center justify-between gap-3 py-3"
                key={m.key}
              >
                <span>
                  {i + 1}. {m.section && m.section + " · "}
                  {m.title}
                </span>
                <span className="text-sm text-body">
                  {m.required === false ? "Optional" : "Required"}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <p className="rounded-control bg-surface-3 p-4 text-sm">
          {status === "open"
            ? "Saving opens registration. Only confirmed members can watch lessons."
            : status === "archived"
              ? "Archiving ends student access. Completion history is retained."
              : status === "closed"
                ? "Only existing students retain access."
                : "This draft stays hidden from members."}{" "}
          {locked &&
            "Replacing a video resets its playback position. Past completions stay in history."}
        </p>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 font-semibold">After saving</legend>
          {[
            ["", "Class list"],
            ["materials", "Attach materials"],
            ["live", "Live sessions"],
          ].map(([path, label]) => (
            <button
              type="button"
              key={path}
              aria-pressed={destination === path}
              onClick={() => go(path)}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-line px-4 text-sm aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-700"
            >
              {path === "materials" ? (
                <FolderOpen size={16} />
              ) : path ? (
                <Radio size={16} />
              ) : (
                <ArrowRight size={16} />
              )}
              {label}
            </button>
          ))}
        </fieldset>
      </div>
    </GuidedForm>
  );
}
