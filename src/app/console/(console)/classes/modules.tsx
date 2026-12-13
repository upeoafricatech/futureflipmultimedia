"use client";
import { ArrowDown, ArrowUp, Trash2, Plus } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { parseVideoUrl } from "@/components/admin/studio/video";

export type ModuleDraft = { key: string; title: string; url: string };
export function videoId(url: string) {
  const video = parseVideoUrl(url);
  return video?.provider === "youtube" && video.id.length === 11
    ? video.id
    : "";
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
              { key: crypto.randomUUID(), title: "", url: "" },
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
            <label>
              Module title
              <input
                className={inputClass}
                required
                maxLength={150}
                pattern=".*\S.*"
                value={item.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label>
              YouTube link
              <input
                className={inputClass}
                required
                value={item.url}
                maxLength={1500}
                onChange={(e) => update({ url: e.target.value })}
                placeholder="https://youtu.be/…"
              />
            </label>
          </div>
        );
      })}
    </div>
  );
}
