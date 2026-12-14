"use client";
import { useState, useTransition, useRef } from "react";
import {
  UploadCloud,
  FileText,
  LockKeyhole,
  Download,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { inputClass } from "@/components/admin/ui";
import {
  downloadLink,
  maxBytes,
  sizeLabel,
  type Materials,
  type Material,
} from "@/lib/class-materials";
import { changeMaterial } from "./actions";
export function MaterialEditor({
  course,
  items,
}: {
  course: string;
  items: Materials;
}) {
  const [replace, setReplace] = useState<Material | null>(null);
  const [version, select] = useState("");
  const [error, warn] = useState(""),
    [notice, notify] = useState("");
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  function reset() {
    form.current?.reset();
    setReplace(null);
    select("");
    warn("");
  }
  function submit(data: FormData) {
    notify("");
    warn("");
    const file = data.get("file");
    if (file instanceof File && file.size > maxBytes) {
      warn("Choose a file smaller than 4 MB.");
      return;
    }
    start(async () => {
      try {
        const message = await changeMaterial(data);
        if (message) {
          warn(message);
          return;
        }
        reset();
        notify(
          data.get("action") === "remove"
            ? "Removed from the classroom."
            : replace
              ? "File replaced."
              : "File attached.",
        );
      } catch {
        warn("Could not save. Check your connection and retry.");
      }
    });
  }
  const button =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-3 text-sm font-semibold text-brand-600 hover:bg-brand-50";
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <form
        ref={form}
        key={replace?.id ?? "new"}
        className="space-y-4 rounded-media border border-line bg-surface p-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit(new FormData(e.currentTarget));
        }}
      >
        <h2 className="text-xl font-semibold">
          {replace ? "Replace file" : "Attach a file"}
        </h2>
        <input type="hidden" name="course" value={course} />
        <input type="hidden" name="version" value={version} />
        <input type="hidden" name="remove" value={replace?.id ?? ""} />
        <input type="hidden" name="action" value="attach" />
        <fieldset disabled={pending} className="grid min-w-0 gap-4">
          <label>
            Available in
            <select
              className={inputClass}
              value={version}
              disabled={!!replace}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">Whole class</option>
              {items.lessons.map((l, i) => (
                <option key={l.version} value={l.version}>
                  {i + 1}. {l.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Resource name
            <input
              required
              name="label"
              className={inputClass}
              maxLength={120}
              defaultValue={replace?.label}
              placeholder="e.g. Shot planning worksheet"
            />
          </label>
          <label className="grid min-w-0 gap-2 rounded-control border border-dashed border-brand-300 bg-brand-50 p-4 text-sm">
            <UploadCloud className="text-brand-600" />
            PDF, JPG, PNG or TXT · Up to 4 MB
            <input
              type="file"
              name="file"
              className="min-w-0 w-full file:mr-2 file:rounded-control file:bg-surface file:p-2 file:font-semibold"
              required
              accept=".pdf,.jpg,.jpeg,.png,.txt"
            />
          </label>
          <p className="flex gap-2 text-xs text-body">
            <LockKeyhole size={16} className="shrink-0" />
            Only confirmed learners can download. Changes apply immediately to
            saved lessons. Replacing a video hides its previous files.
          </p>
          <button className="min-h-11 rounded-pill bg-studio px-4 font-semibold text-paper disabled:opacity-60">
            {pending ? "Saving…" : replace ? "Replace file" : "Attach file"}
          </button>
          {replace && (
            <button type="button" className={button} onClick={reset}>
              Cancel replacement
            </button>
          )}
        </fieldset>
        {error && (
          <p role="alert" className="text-on-air">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-success">
            {notice}
          </p>
        )}
      </form>
      <section className="min-w-0 divide-y divide-line rounded-media border border-line bg-paper">
        <h2 className="p-5 text-lg font-semibold">
          Attached files · {items.files.length}
        </h2>
        {!items.files.length && (
          <p className="p-6 text-body">
            Add a class handout or choose a lesson to attach a worksheet.
          </p>
        )}
        {items.files.map((f) => (
          <article key={f.id} className="space-y-2 break-words p-5">
            <p className="text-sm font-semibold text-brand-600">
              {items.lessons.find((l) => l.version === f.version)?.title ??
                "Whole class"}
            </p>
            <h3 className="flex items-center gap-2 font-semibold">
              <FileText className="shrink-0" size={18} />
              {f.label}
            </h3>
            <p className="text-xs text-body">
              {f.extension.toUpperCase()} · {sizeLabel(f.bytes)} ·{" "}
              {new Date(f.uploaded).toLocaleDateString("en-GB", {
                timeZone: "UTC",
              })}
            </p>
            <div className="flex flex-wrap">
              <a
                className={button}
                href={downloadLink(course, f.id, true)}
                download
              >
                <Download size={16} />
                Download
              </a>
              <button
                className={button}
                disabled={pending}
                onClick={() => {
                  reset();
                  setReplace(f);
                  select(f.version ?? "");
                  notify("");
                  requestAnimationFrame(() =>
                    form.current?.scrollIntoView({ block: "center" }),
                  );
                }}
              >
                <RefreshCw size={16} />
                Replace
              </button>
              <button
                disabled={pending}
                className={button}
                onClick={() => {
                  if (
                    !window.confirm(
                      "Remove “" +
                        f.label +
                        "” from the classroom? Copies already downloaded will remain on members’ devices.",
                    )
                  )
                    return;
                  const data = new FormData();
                  for (const [k, v] of Object.entries({
                    course,
                    version: f.version ?? "",
                    remove: f.id,
                    action: "remove",
                  }))
                    data.set(k, v);
                  submit(data);
                }}
              >
                <Trash2 size={16} />
                Remove
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
