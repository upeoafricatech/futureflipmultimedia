"use server";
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
  revalidatePath("/dashboard/classes");
  revalidatePath("/console/enrolments");
  return "";
}
