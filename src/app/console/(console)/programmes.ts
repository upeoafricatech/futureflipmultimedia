"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { contestantSchema, classSchema } from "@/lib/programmes";
import { revokeLiveAccess } from "@/lib/live-revoke";

async function editor() {
  const staff = await getStaff();
  if (!staff || !["owner", "editor"].includes(staff.role))
    throw Error("Editor access required");
  return createClient();
}
const existing = z.object({ id: z.uuid(), revision: z.int().positive() });
const change = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("contestant"),
    record: existing.nullable(),
    values: contestantSchema,
  }),
  z.object({ kind: z.literal("remove"), record: existing }),
  z.object({
    kind: z.literal("class"),
    record: existing.nullable(),
    values: classSchema,
  }),
]);
export async function saveProgramme(input: unknown) {
  const result = await persist(input);
  return typeof result === "string" ? result : "";
}
export async function saveClass(input: unknown) {
  return persist({
    kind: "class",
    ...z.object({ values: z.unknown(), record: z.unknown() }).parse(input),
  });
}
async function persist(input: unknown) {
  const db = await editor();
  const parsed = change.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return [issue.path.slice(1).join(" "), issue.message].join(" ");
  }
  const data = parsed.data;
  const r = data.record;
  const mutation =
    data.kind === "remove"
      ? db
          .from("contestants")
          .delete()
          .eq("id", data.record.id)
          .eq("revision", data.record.revision)
      : data.kind === "contestant"
        ? r
          ? db
              .from("contestants")
              .update({ ...data.values, revision: r.revision + 1 })
              .eq("id", r.id)
              .eq("revision", r.revision)
          : db.from("contestants").insert(data.values)
        : r
          ? db
              .from("masterclasses")
              .update({ ...data.values, revision: r.revision + 1 })
              .eq("id", r.id)
              .eq("revision", r.revision)
          : db.from("masterclasses").insert(data.values);
  const { data: row, error } = await mutation.select("id").maybeSingle();
  if (error?.code === "23503" && data.kind === "remove")
    return "This profile is linked to a voting round. Unpublish it to hide the profile.";
  if (error)
    return error.code === "P0001"
      ? error.message
      : "Save failed. Check your values and permissions.";
  if (!row) return "This record changed. Reload before editing again.";
  if (data.kind === "class") {
    if (data.values.status === "archived")
      await revokeLiveAccess({ course: row.id });
    for (const path of [
      "/console/classes",
      "/masterclass",
      "/dashboard/classes",
      "/console/enrolments",
    ])
      revalidatePath(path);
  } else {
    for (const path of ["/console/contestants", "/rap-rampage", "/dance-plus"])
      revalidatePath(path);
  }
  return { id: row.id };
}

const decision = z.object({
  p_id: z.uuid(),
  p_action: z.enum(["confirmed", "rejected", "refunded", "admit", "cancelled"]),
  p_status: z.enum([
    "submitted",
    "pending",
    "confirmed",
    "waitlisted",
    "rejected",
  ]),
});
export async function reviewEnrollment(input: unknown) {
  const db = await editor();
  const args = decision.parse(input);
  const { error } = await db.rpc("review_enrollment", args);
  if (error)
    return error.code === "P0001"
      ? error.message
      : "Could not update enrolment.";
  if (args.p_action === "refunded" || args.p_action === "cancelled")
    await revokeLiveAccess({ enrollment: args.p_id });
  for (const path of [
    "/console",
    "/console/enrolments",
    "/console/audit",
    "/dashboard/payments",
    "/dashboard/classes",
    "/masterclass",
  ])
    revalidatePath(path);
  return "";
}
