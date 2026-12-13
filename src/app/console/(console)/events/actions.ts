"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { sanitizeArticleHtml } from "@/lib/blog";
import { eventSchema, type EventInput } from "@/lib/event-schedule";

export async function saveEvent(id: string | null, input: EventInput) {
  const staff = await getStaff();
  if (!staff || staff.role === "sales")
    return { error: "Editor access required" };
  const result = eventSchema.safeParse(input);
  if (!z.uuid().nullable().safeParse(id).success)
    return { error: "Invalid event" };
  if (!result.success) return { error: result.error.issues[0].message };
  const { publication, publishAt, ...fields } = result.data;
  const db = await createClient();
  const current = id
    ? (
        await db
          .from("events")
          .select("published_at")
          .eq("id", id)
          .is("deleted_at", null)
          .maybeSingle()
      ).data
    : null;
  if (id && !current)
    return { error: "Refresh to check this event is still available" };
  const now = new Date().toISOString();
  const published_at =
    publication === "draft"
      ? null
      : publication === "scheduled"
        ? publishAt
        : current?.published_at &&
            Date.parse(current.published_at) <= Date.now()
          ? current.published_at
          : now;
  const row = {
    ...fields,
    body: sanitizeArticleHtml(fields.body),
    published_at,
    cover_path: fields.cover_path || null,
    action_url: fields.action_url || null,
  };
  const query = id
    ? db.from("events").update(row).eq("id", id).is("deleted_at", null)
    : db.from("events").insert({ ...row, created_by: staff.id });
  const { data, error } = await query.select("id").single();
  if (error)
    return {
      error:
        error.code === "23505"
          ? "Another event uses this slug"
          : "Unable to save this event. Check the fields and try again.",
    };
  for (const path of [
    "/events",
    "/console",
    "/console/events",
    "/console/newsletter/compose",
    "/dashboard/notifications",
    "/watch",
  ])
    revalidatePath(path);
  revalidatePath("/events/[slug]", "page");
  return { id: data.id };
}
