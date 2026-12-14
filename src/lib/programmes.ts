import { courseDetails, lessonDetails, lessonVideo } from "./learning";
import { z } from "zod";
import { masterclassTopic } from "@/content/masterclass";
import { slugSchema, showImage } from "@/lib/shows/schema";

export const contestantSchema = z
  .object({
    show_slug: slugSchema,
    season_id: z.uuid(),
    stage_name: z.string().trim().min(1).max(100),
    act_type: z.enum(["Solo dancer", "Team", "Rapper", "Group"]),
    bio: z.string().trim().min(1).max(2500),
    photo_src: showImage,
    photo_alt: z.string().trim().min(1).max(300),
    video_url: z
      .url({ protocol: /^https$/ })
      .max(1000)
      .or(z.literal("")),
    consent: z.boolean(),
    published: z.boolean(),
    sort_order: z.number().int().min(0).max(99999),
  })
  .refine(
    (v) =>
      v.show_slug === "dance-plus"
        ? ["Team", "Solo dancer"].includes(v.act_type)
        : ["Rapper", "Group"].includes(v.act_type),
    "Choose an act type for this show",
  )
  .refine(
    (v) => !v.published || v.consent,
    "Consent is required before publication",
  );
export type ContestantInput = z.infer<typeof contestantSchema>;
export type Contestant = ContestantInput & {
  id: string;
  revision: number;
  created_at: string;
};
export const moduleList = z
  .array(
    lessonDetails.extend({
      videoId: z
        .string()
        .regex(/^[a-zA-Z0-9_-]{11}$/, "Enter a YouTube video link"),
    }),
  )
  .max(50);
export type Lesson = z.infer<typeof moduleList>[number];
export const liveDestination =
  "https://www.futureflipmultimedia.com/dashboard/classes";
export const classSchema = z
  .object({
    modules: moduleList.default([]),
    course_details: courseDetails.optional(),
    topic: z
      .string()
      .refine((v) => !!masterclassTopic(v), "Choose a curriculum topic"),
    title: z.string().trim().min(1).max(150),
    summary: z.string().trim().min(1).max(2000),
    format: z.enum(["recorded", "live"]),
    starts_at: z.iso.datetime().nullable(),
    fee: z.number().min(0).max(9999999999.99).multipleOf(0.01),
    currency: z.string().regex(/^[A-Z]{3}$/),
    capacity: z.number().int().positive().max(1000000).nullable(),
    session_url: z
      .url({ protocol: /^https$/ })
      .max(1500)
      .refine((value) => {
        if (!URL.canParse(value)) return false;
        const url = new URL(value);
        return !url.username && !url.password && url.pathname.length > 1;
      }, "Enter a session link"),
    status: z.enum(["open", "closed", "draft", "archived"]),
    instructions: z.string().trim().max(1200),
  })
  .refine(
    (c) =>
      c.format === "live"
        ? !!c.starts_at && c.session_url === liveDestination
        : /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[\w-]{11}(?:[?&#].*)?$/.test(
            c.session_url,
          ),
    "Add a YouTube video URL for recordings or a start time for live sessions",
  )
  .refine((c) => {
    const ids = c.modules.map((m) => m.videoId);
    const keys = c.modules.map((m) => m.id).filter(Boolean);
    if (c.format === "recorded") {
      if (c.course_details?.intro) ids.push(lessonVideo(c.session_url));
      if (c.course_details?.intro?.id) keys.push(c.course_details.intro.id);
    }
    return (
      ids.length === new Set(ids).size && keys.length === new Set(keys).size
    );
  }, "Each lesson needs a different video and identity.")
  .refine(
    (c) => !c.fee || !!c.instructions,
    "Enter payment instructions for paid classes",
  );
export type ClassInput = z.infer<typeof classSchema>;
export type Masterclass = ClassInput & {
  id: string;
  revision: number;
  created_at: string;
};
export type Session = Omit<
  Masterclass,
  "session_url" | "instructions" | "created_at" | "modules" | "course_details"
> & {
  session_url: string | null;
  instructions: string | null;
  full_class: boolean;
};
export type Enrollment = {
  id: string;
  class_id: string;
  member_id: string;
  member_name: string;
  email: string;
  status: string;
  amount: number;
  currency: string;
  method: string | null;
  reference: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};
export const feeLabel = (fee: number, currency: string) =>
  fee
    ? currency + " " + fee.toLocaleString("en-GB", { minimumFractionDigits: 2 })
    : "Free";
export function sessionTime(time: string | null) {
  return time
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(new Date(time)) + " GMT"
    : "On demand";
}
