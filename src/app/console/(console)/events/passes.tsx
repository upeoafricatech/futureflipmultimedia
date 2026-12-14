"use server";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reasons } from "@/lib/admission";
import { sendTicketLink } from "@/lib/ticket-mail";

export async function operate(input: unknown) {
  const staff = await getStaff();
  const parsed = z
    .object({
      event: z.uuid(),
      id: z.uuid(),
      source: z.enum(["pass", "order"]),
      action: z.enum(["checkin", "void", "send"]),
      reason: z.enum(reasons).optional(),
    })
    .safeParse(input);
  if (!staff || staff.role === "sales" || !parsed.success)
    return "Not permitted.";
  const { event, id, source, action, reason } = parsed.data;
  const db = await createClient();
  if (action === "send") {
    if (source !== "pass") return "Ticket unavailable.";
    const [{ data: p }, { data: e }] = await Promise.all([
      db
        .from("event_passes")
        .select("*")
        .eq("event_id", event)
        .eq("id", id)
        .maybeSingle(),
      db.from("events").select("*").eq("id", event).maybeSingle(),
    ]);
    if (!p || !e) return "Ticket unavailable.";
    return sendTicketLink(p, e);
  }
  if (action === "void" && (staff.role !== "owner" || !reason))
    return "Not permitted.";
  const { error } = await db.rpc("event_admission", {
    p_event: event,
    p_source: source,
    p_id: id,
    p_action: action,
    p_reason: reason,
  });
  revalidatePath("/console/events/" + event + "/attendees");
  revalidatePath("/dashboard/tickets");
  revalidatePath("/guest");
  return error
    ? "Entry blocked. Check the latest status before proceeding."
    : action === "checkin"
      ? "Check-in confirmed."
      : "Ticket voided.";
}
