"use client";
import { ArrowDown, ArrowUp, Trash2, Plus } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { lessonVideo as videoId } from "@/lib/learning";
import type { Lesson } from "@/lib/programmes";
export type ModuleDraft = Omit<Lesson, "videoId"> & {
  key: string;
  url: string;
};
export function details(m: ModuleDraft) {
  return {
    id: m.id,
    title: m.title,
    section: m.section,
    objective: m.objective,
    notes: m.notes,
    captions: m.captions,
    required: m.required ?? true,
  };
}
export function LessonFields({
  item,
  update,
  first = false,
}: {
  item: ModuleDraft;
  update: (patch: Partial<ModuleDraft>) => void;
  first?: boolean;
}) {
  const id = videoId(item.url);
  return (
    <>
      <label>
        {first ? "First lesson title" : "Lesson title"}
        <input
          className={inputClass}
          required
          maxLength={150}
          value={item.title}
          onChange={(e) => update({ title: e.target.value })}
        />
      </label>
      <label>
        Section
        <input
          className={inputClass}
          maxLength={100}
          value={item.section ?? ""}
          onChange={(e) => update({ section: e.target.value })}
        />
      </label>
      <label className="col-span-full">
        Unlisted YouTube link or embed code
        <input
          className={inputClass}
          required
          maxLength={3000}
          placeholder="https://youtu.be/…"
          value={item.url}
          onChange={(e) => update({ url: e.target.value })}
        />
      </label>
      {id ? (
        <details className="col-span-full text-sm text-brand-600">
          <summary className="cursor-pointer">Preview video</summary>
          <iframe
            loading="lazy"
            title={"Preview " + item.title}
            className="mt-3 aspect-video w-full max-w-lg rounded-media"
            src={"https://www.youtube-nocookie.com/embed/" + id + "?rel=0"}
            allowFullScreen
          />
        </details>
      ) : (
        item.url && <p role="alert">Check the YouTube link or embed code.</p>
      )}
      <label>
        Learning objective
        <input
          className={inputClass}
          maxLength={400}
          value={item.objective ?? ""}
          onChange={(e) => update({ objective: e.target.value })}
        />
      </label>
      <label>
        Caption languages
        <input
          className={inputClass}
          maxLength={160}
          value={item.captions ?? ""}
          onChange={(e) => update({ captions: e.target.value })}
        />
      </label>
      <label className="col-span-full">
        Lesson notes
        <textarea
          className={inputClass}
          rows={3}
          maxLength={4000}
          value={item.notes ?? ""}
          onChange={(e) => update({ notes: e.target.value })}
        />
      </label>
      {!first && (
        <label className="col-span-full flex items-center gap-2">
          <input
            type="checkbox"
            checked={item.required ?? true}
            onChange={(e) => update({ required: e.target.checked })}
          />
          Required for completion
        </label>
      )}
    </>
  );
}
export function Modules({
  items,
  onChange,
}: {
  items: ModuleDraft[];
  onChange: (next: ModuleDraft[]) => void;
}) {
  function move(index: number, by: number) {
    const copy = items.slice();
    const [item] = copy.splice(index, 1);
    copy.splice(index + by, 0, item);
    onChange(copy);
  }
  return (
    <div className="col-span-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">
          Extra modules{" "}
          <span className="text-xs font-normal text-body">(optional)</span>
        </h3>
        <AdminBtn
          disabled={items.length >= 50}
          variant="ghost"
          icon={<Plus />}
          onClick={() =>
            onChange([
              ...items,
              {
                key: crypto.randomUUID(),
                id: crypto.randomUUID(),
                title: "",
                url: "",
              },
            ])
          }
        >
          Add module
        </AdminBtn>
      </div>
      {items.map((item, i) => {
        const update = (patch: Partial<ModuleDraft>) =>
          onChange(items.map((m, j) => (j === i ? { ...m, ...patch } : m)));
        return (
          <div
            key={item.key}
            className="grid gap-3 border-t border-line pt-3 sm:grid-cols-2"
          >
            <div className="col-span-full flex items-center justify-between">
              <h4 className="text-sm font-semibold">Module {i + 1}</h4>
              <div className="flex [&_button]:grid [&_button]:size-10 [&_button]:place-items-center [&_button]:rounded-lg [&_button]:hover:bg-surface-3 [&_button]:disabled:opacity-30">
                <button
                  type="button"
                  aria-label={"Move module " + (i + 1) + " up"}
                  disabled={!i}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp size={17} />
                </button>
                <button
                  type="button"
                  aria-label={"Move module " + (i + 1) + " down"}
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={17} />
                </button>
                <button
                  type="button"
                  aria-label={"Remove module " + (i + 1)}
                  onClick={() => {
                    if (
                      (!item.title && !item.url) ||
                      window.confirm("Remove this module?")
                    )
                      onChange(items.filter((m) => m !== item));
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
            <LessonFields item={item} update={update} />
          </div>
        );
      })}
    </div>
  );
}
