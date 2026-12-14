"use server";
import { createClient } from "@/lib/supabase/server";
import { saveResult } from "@/lib/learning";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { formVerified } from "@/lib/turnstile";
import { memberForm } from "@/lib/verified-forms";

const input = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("join"),
    id: z.uuid(),
    revision: z.int().positive(),
  }),
  z.object({
    kind: z.literal("payment"),
    id: z.uuid(),
    method: z.enum(["Orange Money", "Afrimoney", "Cash"]),
    reference: z.string().trim().min(3).max(100),
  }),
]);
export async function register(raw: unknown, token?: string) {
  const user = await requireUser("/dashboard/classes");
  if (!(await formVerified(token, "class")))
    return "Complete the security check and try again.";
  const parsed = input.safeParse(raw);
  if (!parsed.success) return "Check your registration details.";
  const v = parsed.data;
  const { error } =
    v.kind === "join"
      ? await memberForm(user.sub, "enroll_class", {
          p_class: v.id,
          p_revision: v.revision,
        })
      : await memberForm(user.sub, "submit_class_payment", {
          p_id: v.id,
          p_method: v.method,
          p_reference: v.reference,
        });
  if (error)
    return error.code === "23505"
      ? v.kind === "join"
        ? "You already registered for this session."
        : "That payment reference is already in use."
      : error.code === "P0001"
        ? error.message
        : "Unable to register. Refresh and try again.";
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/classes");
  revalidatePath("/console/enrolments");
  return "";
}

const saveInput = z.object({
  classId: z.uuid(),
  version: z.uuid(),
  seconds: z.int().min(0).max(86400),
  completion: z.enum(["ended", "manual"]).nullable(),
  previous: z.iso.datetime({ offset: true }).nullable(),
});
export async function saveProgress(raw: unknown) {
  await requireUser("/dashboard/classes");
  const parsed = saveInput.safeParse(raw);
  if (!parsed.success)
    return { error: "Invalid lesson. Refresh this class." } as const;
  const t = parsed.data;
  const { data, error } = await (
    await createClient()
  ).rpc("save_lesson_progress", {
    p_class: t.classId,
    p_version: t.version,
    p_seconds: t.seconds,
    p_completion: t.completion,
    p_previous: t.previous,
  });
  if (error)
    return {
      error:
        error.code === "P0001"
          ? error.message + ". Refresh this class."
          : "Could not sync progress. Try again.",
    } as const;
  const result = saveResult.safeParse(data);
  if (!result.success)
    return { error: "Unable to verify progress. Refresh this class." } as const;
  if (t.completion) {
    revalidatePath("/dashboard/classes");
    revalidatePath("/dashboard");
  }
  return { value: result.data } as const;
}
