"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { publication, schemas, slugSchema } from "@/lib/shows/schema";

const request = z.object({
  slug: slugSchema,
  revision: z.int().positive(),
  publish: z.boolean(),
  content: z.unknown(),
});

export async function saveShow(input: unknown) {
  const staff = await getStaff();
  if (!staff || !["owner", "editor"].includes(staff.role))
    return { error: "You need an editor or owner account." };
  const parsed = request.safeParse(input);
  if (!parsed.success) return { error: "Check the show and reload this page." };
  const { slug, revision, publish, content } = parsed.data;
  const validated = schemas[slug].safeParse(content);
  if (!validated.success) {
    const issue = validated.error.issues[0];
    return {
      section: String(issue.path[0]),
      error:
        issue.path
          .map((k) => (typeof k === "number" ? "#" + (k + 1) : String(k)))
          .join(" / ") +
        " — " +
        issue.message,
    };
  }
  const draft = validated.data;
  if (JSON.stringify(draft).length > 300000)
    return { error: "This page is too large. Reduce the number of entries." };
  const db = await createClient();
  const { data, error } = await db
    .from("show_pages")
    .update({
      revision: revision + 1,
      updated_by: staff.id,
      draft,
      has_draft: !publish,
      ...(publish
        ? {
            published: publication(draft),
            published_at: new Date().toISOString(),
          }
        : {}),
    })
    .eq("slug", slug)
    .eq("revision", revision)
    .select("revision,published_at")
    .maybeSingle();
  if (error)
    return {
      error: error.message.includes("Move contestants")
        ? "Move contestants before removing their season."
        : "Could not save this show. Check your connection and editing permissions.",
    };
  if (!data)
    return {
      error:
        "This show changed in another session. Copy your edits and reload before saving.",
    };
  if (publish) revalidatePath("/" + slug);
  return { revision: data.revision, publishedAt: data.published_at };
}
