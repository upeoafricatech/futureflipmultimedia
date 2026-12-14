import { z } from "zod";

export const maxBytes = 4 * 1024 * 1024;
export const formats = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  txt: "text/plain",
} as const;
export const material = z.object({
  id: z.uuid(),
  version: z.uuid().nullable(),
  label: z.string().trim().min(1).max(120),
  extension: z.enum(["pdf", "png", "jpg", "txt"]),
  bytes: z.int().positive().max(maxBytes),
  uploaded: z.iso.datetime({ offset: true }),
});
export const materials = z.object({
  title: z.string(),
  lessons: z.array(z.object({ title: z.string(), version: z.uuid() })),
  files: z.array(material),
});
export type Material = z.infer<typeof material>;
export type Materials = z.infer<typeof materials>;
export function sizeLabel(size: number) {
  return size >= 1048576
    ? (size / 1048576).toFixed(1) + " MB"
    : Math.ceil(size / 1024) + " KB";
}
export function downloadLink(course: string, file: string, editor = false) {
  return (
    (editor ? "/console" : "/dashboard") +
    "/classes/download?course=" +
    course +
    "&file=" +
    file
  );
}
export const destination = z.object({
  course: z.uuid(),
  version: z.uuid().nullable(),
  remove: z.uuid().nullable(),
});
export const fileInfo = z.object({
  name: z.string().min(1).max(255),
  size: z.int().positive().max(maxBytes),
  type: z.string(),
});
export function inspectMaterial(
  file: z.infer<typeof fileInfo>,
  bytes: Uint8Array,
) {
  if (!fileInfo.safeParse(file).success || file.size !== bytes.length)
    return null;
  const ext = file.name
    .split(".")
    .pop()
    ?.toLowerCase()
    .replace(/^jpeg$/, "jpg");
  const head = (...values: number[]) => values.every((n, i) => bytes[i] === n);
  const tail = (...values: number[]) =>
    values.every((n, i) => bytes[bytes.length - values.length + i] === n);
  if (
    ext === "jpg" &&
    file.type === formats.jpg &&
    head(255, 216, 255) &&
    tail(255, 217)
  )
    return ext;
  if (
    ext === "png" &&
    file.type === formats.png &&
    head(137, 80, 78, 71, 13, 10, 26, 10) &&
    tail(73, 69, 78, 68, 174, 66, 96, 130)
  )
    return ext;
  if (ext === "pdf" && file.type === formats.pdf) {
    const text = new TextDecoder("latin1").decode(bytes);
    if (
      /^%PDF-\d\.\d/.test(text) &&
      /%%EOF\s*$/.test(text) &&
      !/\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|OpenAction)\b/i.test(
        text.replace(/#([\da-f]{2})/gi, (_, n) =>
          String.fromCharCode(parseInt(n, 16)),
        ),
      )
    )
      return ext;
  }
  if (ext === "txt" && file.type === formats.txt && !bytes.includes(0)) {
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (text.trim() && !/^\s*(?:#!|<|MZ)/i.test(text)) return ext;
    } catch {
      return null;
    }
  }
  return null;
}
