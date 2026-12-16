"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { access } from "./data";
import { slugSchema } from "@/lib/shows/schema";
import { youtubeId } from "@/lib/member-media";
const date = z.iso
  .datetime({ local: true })
  .transform((s) => s + "Z")
  .refine((s) => Date.parse(s) > Date.now(), "Choose a future time in GMT.");
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const entry = z.object({
  name: text(2, 80),
  statement: text(5, 1200),
  consent: z.literal("yes"),
  video: z
    .string()
    .trim()
    .transform(
      (v) =>
        v.match(
          /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/,
        )?.[1],
    )
    .pipe(youtubeId),
});
export async function save(_: string, form: FormData) {
  const f = Object.fromEntries(form);
  const op = z
    .enum([
      "issue",
      "revoke",
      "create",
      "close",
      "apply",
      "withdrawn",
      "invited",
      "selected",
      "shortlisted",
      "declined",
    ])
    .safeParse(f.op).data;
  if (!op) return "Invalid action.";
  const staff = op !== "apply" && op !== "withdrawn";
  const db = await access(staff, "auditions");
  const id = z.uuid().safeParse(f.id).data;
  if (op !== "create" && !id) return "Invalid record.";
  let result;
  if (op === "issue" || op === "revoke")
    result = await db.rpc("manage_award", {
      p_id: id!,
      p_issue: op === "issue",
    });
  else if (op === "create") {
    const call = z
      .object({
        title: text(3, 100),
        brief: text(5, 1500),
        deadline: date,
        season: z.string(),
      })
      .safeParse(f);
    if (!call.success) return call.error.issues[0].message;
    const { season, ...fields } = call.data;
    const pair = z.tuple([slugSchema, z.uuid()]).safeParse(season.split("/"));
    if (!pair.success) return "Choose a published season.";
    result = await db
      .from("audition_calls")
      .insert({ ...fields, show_slug: pair.data[0], season_id: pair.data[1] });
  } else if (op === "close")
    result = await db
      .from("audition_calls")
      .update({ closed: true })
      .eq("id", id!)
      .select("id")
      .single();
  else {
    const payload = (
      op === "apply"
        ? entry
        : op === "withdrawn"
          ? z.object({})
          : z.object({
              previous: z.enum(["submitted", "shortlisted", "invited"]),
              ...(op === "invited" ? { at: date, details: text(3, 500) } : {}),
            })
    ).safeParse(f);
    if (!payload.success)
      return op === "apply"
        ? "Check the name, YouTube link, introduction and consent."
        : "Check the audition details and choose a future GMT time.";
    result = await db.rpc("audition_action", {
      p_id: id!,
      p_action: op,
      p_data: payload.data,
    });
  }
  if (result.error)
    return result.error.code === "23505"
      ? "An entry already exists for this season."
      : "Could not save. Refresh and check the current status.";
  for (const root of ["/dashboard", "/console"])
    revalidatePath(
      root +
        (op === "issue" || op === "revoke" ? "/certificates" : "/auditions"),
    );
  return "Saved.";
}
