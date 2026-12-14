"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { sendHtml, escapeHtml } from "@/lib/notify";
import { revokeLiveAccess } from "@/lib/live-revoke";
import { decision, minor } from "./model";

export async function decide(raw: unknown) {
  const input = decision.safeParse(raw);
  if (!input.success)
    return { error: "Verify the amount, reference and required fields." };
  const v = input.data;
  const staff = await getStaff();
  if (
    !staff ||
    !["owner", "editor"].includes(staff.role) ||
    (v.action === "refund" && staff.role !== "owner")
  )
    return { error: "Payment access required." };
  const db = await createClient();
  const { data, error } = await db.rpc("finance_decide", {
    p_code: v.code,
    p_revision: v.revision,
    p_action: v.action,
    p_minor: v.action === "reject" ? 0 : minor(v.value),
    p_reason: v.reason,
    p_refund: v.refund,
  });
  if (error)
    return {
      error:
        error.code === "P0001"
          ? error.message
          : error.code === "23505"
            ? "This refund reference was already recorded."
            : "Refresh the transaction to check the latest decision.",
    };
  const result = z
    .object({
      status: z.enum(["paid", "rejected", "refunded"]),
      email: z.string().nullable(),
      guest: z.boolean(),
      kind: z.enum(["class", "vote", "ticket"]),
      source: z.uuid(),
      title: z.string(),
    })
    .parse(data);
  if (result.kind === "class" && result.status === "refunded")
    await revokeLiveAccess({ enrollment: result.source });
  revalidatePath("/console", "layout");
  revalidatePath("/dashboard", "layout");
  for (const path of [
    "/guest",
    "/vote",
    "/dance-plus",
    "/rap-rampage",
    "/events",
    "/masterclass",
    "/",
  ])
    revalidatePath(path);
  let sent = false;
  try {
    if (result.email) {
      const heading = {
        paid: "Payment confirmed",
        rejected: "Please check your payment reference",
        refunded: "Refund recorded",
      }[result.status];
      const url = new URL(
        result.guest ? "/guest" : "/dashboard/payments",
        process.env.NEXT_PUBLIC_SITE_URL ||
          "https://www.futureflipmultimedia.com",
      ).href;
      const note =
        result.status === "paid"
          ? {
              class: "Your class is ready.",
              vote: "Your vote has been counted.",
              ticket: "Your ticket is ready.",
            }[result.kind]
          : v.reason;
      const message = await sendHtml({
        to: result.email,
        subject: heading,
        heading,
        preview: heading,
        body:
          escapeHtml(result.title + " · " + v.code) +
          "<br/>" +
          escapeHtml(note) +
          (result.status === "rejected"
            ? "<br/>Open your order to correct the reference."
            : ""),
        buttonLabel: result.guest
          ? "Verify email and view orders"
          : "View payments",
        buttonUrl: url,
      });
      sent = !!message.id;
    }
  } catch {}
  return {
    message: sent
      ? "Decision saved. Email accepted for delivery."
      : "Decision saved. Email delivery could not be confirmed.",
  };
}
export async function setReviewer(id: string, enabled: boolean) {
  if (
    !z.uuid().safeParse(id).success ||
    typeof enabled !== "boolean" ||
    (await getStaff())?.role !== "owner"
  )
    return "Owner access required.";
  const { error } = await (
    await createClient()
  ).rpc("set_payment_reviewer", { p_editor: id, p_enabled: enabled });
  if (error) return "Could not update this editor. Refresh Team and try again.";
  revalidatePath("/console", "layout");
  return "";
}
