import { z } from "zod";
import { parseVideoUrl } from "@/components/admin/studio/video";
import { showImage } from "@/lib/shows/schema";

// Never render author-supplied markup. Only a single YouTube ID survives.
export function lessonVideo(raw: string) {
  let value = raw.trim();
  if (value.startsWith("<")) {
    const frame = /^<iframe\s+([^<>]*)>\s*<\/iframe>$/i.exec(value);
    if (!frame) return "";
    const matches = [
      ...frame[1].matchAll(/(?:^|\s)src\s*=\s*(['"])([^'"]+)\1/gi),
    ];
    if (matches.length !== 1) return "";
    value = matches[0][2].replaceAll("&amp;", "&");
  }
  if (
    !/^(?:https:\/\/)?(?:(?:www\.|m\.|music\.)?youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(
      value,
    )
  )
    return "";
  const video = parseVideoUrl(value);
  return video?.provider === "youtube" && /^[\w-]{11}$/.test(video.id)
    ? video.id
    : "";
}
export const lessonDetails = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1).max(150),
  section: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(4000).optional(),
  objective: z.string().trim().max(400).optional(),
  captions: z.string().trim().max(160).optional(),
  required: z.boolean().optional(),
});
export const courseDetails = z
  .object({
    minutes: z.int().min(5).max(240).optional(),
    teacher: z.string().trim().max(120).optional(),
    level: z.string().trim().max(60).optional(),
    outcomes: z.string().trim().max(1200).optional(),
    prerequisites: z.string().trim().max(600).optional(),
    cover: z.union([showImage, z.literal("")]).optional(),
    alt: z.string().trim().max(200).optional(),
    intro: lessonDetails.optional(),
  })
  .refine((d) => !d.cover || !!d.alt, "Describe the cover image.");
const timestamp = z.iso.datetime({ offset: true });
export const checkpoint = z.object({
  seconds: z.int().min(0).max(86400),
  completed: timestamp.nullable(),
  updated: timestamp.nullable(),
});
export const saveResult = checkpoint.extend({ earned: timestamp.nullable() });
export const courseList = z.array(
  z.object({
    id: z.uuid(),
    teacher: z.string(),
    level: z.string(),
    outcomes: z.string(),
    prerequisites: z.string(),
    cover: z.union([showImage, z.literal("")]).catch(""),
    alt: z.string(),
    earned: timestamp.nullable(),
    past: z.array(z.object({ title: z.string(), completed: timestamp })),
    lessons: z.array(
      checkpoint.extend({
        id: z.guid(),
        version: z.uuid(),
        title: z.string(),
        section: z.string(),
        required: z.boolean(),
        videoId: z
          .string()
          .regex(/^[\w-]{11}$/)
          .nullable(),
        notes: z.string().nullable(),
        objective: z.string().nullable(),
        captions: z.string().nullable(),
      }),
    ),
  }),
);
export type Course = z.infer<typeof courseList>[number];
export type Episode = Course["lessons"][number];
export function progress(course: Pick<Course, "lessons" | "earned">) {
  const all = course.lessons,
    required = all.filter((l) => l.required);
  const done = required.filter((l) => l.completed).length;
  const remaining = all.filter((l) => !l.completed);
  const latest = remaining
    .filter((l) => l.updated)
    .sort((a, b) => Date.parse(b.updated!) - Date.parse(a.updated!))[0];
  const next =
    latest ?? remaining.find((l) => l.required) ?? remaining[0] ?? all[0];
  return {
    done,
    total: required.length,
    percent: required.length ? Math.floor((100 * done) / required.length) : 0,
    next,
    remaining,
  };
}
export function learningLink(id: string, lesson?: string) {
  return (
    "/dashboard/classes?session=" + id + (lesson ? "&lesson=" + lesson : "")
  );
}
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
