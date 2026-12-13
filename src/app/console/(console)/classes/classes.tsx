"use client";
import { Modules, videoId, type ModuleDraft } from "./modules";
import { useState } from "react";
import Link from "next/link";
import { Radio, SquarePlay, Plus, Pencil } from "lucide-react";
import { masterclassTopics, masterclassTopic } from "@/content/masterclass";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { feeLabel, sessionTime, type Masterclass } from "@/lib/programmes";
import { saveProgramme } from "../programmes";
import {
  Filter,
  GuidedForm,
  panel,
  pill,
  useMutation,
} from "../editor-controls";
export function Classes({
  items,
  people,
  selected,
}: {
  items: Masterclass[];
  people: { class_id: string; status: string }[];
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
        locked={!!editing && people.some((p) => p.class_id === editing.id)}
      />
    );
  const visible = items.filter(
    (c) =>
      (!filter || filter === c.status) &&
      c.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className={panel}>
      <div className="grid items-center gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto]">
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
        <AdminBtn className="h-11" icon={<Plus />} onClick={() => edit(null)}>
          Add masterclass
        </AdminBtn>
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
        const enrolled = people.filter(
          (p) => p.class_id === c.id && p.status === "confirmed",
        ).length;
        return (
          <article key={c.id} className="flex flex-wrap items-center gap-4 p-5">
            <Icon className="size-6 text-brand-600" />
            <div className="min-w-40 flex-1">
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
            <Link
              href={"/console/enrolments?class=" + c.id}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              {enrolled}
              {c.capacity ? " / " + c.capacity : ""} confirmed
            </Link>
            <AdminBtn variant="ghost" icon={<Pencil />} onClick={() => edit(c)}>
              Edit
            </AdminBtn>
          </article>
        );
      })}
    </div>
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
      title: m.title,
      url: "https://youtu.be/" + m.videoId,
    })),
  );
  const [live, format] = useState(item?.format === "live");
  const [paid, charge] = useState(!!item?.fee);
  const { error, busy, run } = useMutation();
  return (
    <GuidedForm
      title={item ? "Edit masterclass" : "Add masterclass"}
      steps={["Details", "Lessons", "Pricing", "Access"]}
      issues={[
        "",
        modules.some((m) => !videoId(m.url)) &&
          "Enter a valid YouTube link for each module.",
      ]}
      busy={busy}
      error={error}
      cancel={close}
      label="Save masterclass"
      onSave={(f) => {
        const values = {
          ...Object.fromEntries(f),
          modules: modules.map((m) => ({
            title: m.title,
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
        run(
          () => saveProgramme({ kind: "class", values, record: item }),
          close,
        );
      }}
    >
      <>
        <label>
          Class title
          <input
            name="title"
            required
            maxLength={150}
            defaultValue={item?.title}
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
            defaultValue={item?.summary}
            className={inputClass}
          />
        </label>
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
            <option value="live">Live · Meeting link</option>
          </select>
        </label>
        <label>
          {live ? "Live room URL" : "YouTube video URL"}
          <input
            type="url"
            name="session_url"
            required
            defaultValue={item?.session_url}
            className={inputClass}
            placeholder={live ? "https://…" : "https://youtu.be/…"}
          />
        </label>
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
          {live ? "at the scheduled start" : "after enrolment"}.
        </p>
        <Modules items={modules} onChange={setModules} />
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
                defaultValue={item?.fee || ""}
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
                defaultValue={item?.fee ? item.currency : ""}
              />
            </label>
            <label className="col-span-full">
              Payment instructions
              <textarea
                name="instructions"
                className={inputClass}
                rows={3}
                maxLength={1200}
                required
                placeholder="Specify the accepted methods, recipient and payment steps."
                defaultValue={item?.instructions}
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
            defaultValue={item?.status ?? "draft"}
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
    </GuidedForm>
  );
}
