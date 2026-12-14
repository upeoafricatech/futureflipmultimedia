import { Download, FileText, FileImage, FolderOpen } from "lucide-react";
import { downloadLink, sizeLabel, type Material } from "@/lib/class-materials";

export function FileList({
  course,
  files,
}: {
  course: string;
  files: Material[];
}) {
  return (
    <ul className="min-w-0 divide-y divide-line rounded-media border border-line bg-paper">
      {files.map((f) => {
        const Icon = ["png", "jpg"].includes(f.extension)
          ? FileImage
          : FileText;
        return (
          <li key={f.id}>
            <a
              download
              href={downloadLink(course, f.id)}
              className="group flex min-h-16 items-center gap-3 rounded-media p-4 hover:bg-brand-50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-brand-100 text-brand-600">
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-semibold group-hover:underline">
                  {f.label}
                </span>
                <span className="block text-xs text-body">
                  {f.extension.toUpperCase()} · {sizeLabel(f.bytes)} ·{" "}
                  {new Date(f.uploaded).toLocaleDateString("en-GB", {
                    timeZone: "UTC",
                  })}
                </span>
              </span>
              <span className="flex items-center gap-2 text-sm font-semibold text-brand-600">
                <Download size={19} />
                <span className="sr-only sm:not-sr-only">Download</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
export function ResourceGroups({
  course,
  lessons,
  files,
}: {
  course: string;
  lessons: { version: string; title: string }[];
  files: Material[];
}) {
  if (!files.length)
    return (
      <div className="grid justify-items-center gap-2 rounded-media border border-line bg-paper px-5 py-12 text-center">
        <FolderOpen size={32} className="text-brand-600" />
        <h2 className="text-xl font-semibold">No resources yet</h2>
        <p className="text-body">Your instructor’s files will appear here.</p>
      </div>
    );
  return (
    <div className="grid gap-6">
      {[{ version: null, title: "Class materials" }, ...lessons].map((l, i) => {
        const group = files.filter((f) => f.version === l.version);
        return group.length ? (
          <section key={l.version ?? "all"} className="space-y-3">
            <h2 className="text-lg font-semibold">
              {i > 0 && <span className="mr-2 text-brand-600">Lesson {i}</span>}
              {l.title}
            </h2>
            <FileList course={course} files={group} />
          </section>
        ) : null;
      })}
    </div>
  );
}
