"use server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { sendTicketLink } from "@/lib/ticket-mail";
import { z } from "zod";
export async function resendMemberTicket(id: string) {
  const member = await requireUser("/dashboard/tickets");
  if (!z.uuid().safeParse(id).success) return "Ticket unavailable.";
  const db = await createClient();
  const { data: p } = await db
    .from("event_passes")
    .select("*")
    .eq("id", id)
    .eq("member_id", member.sub)
    .maybeSingle();
  if (!p) return "Ticket unavailable.";
  const { data: e } = await db
    .from("events")
    .select("*")
    .eq("id", p.event_id)
    .maybeSingle();
  return e ? sendTicketLink(p, e) : "Ticket unavailable.";
}
