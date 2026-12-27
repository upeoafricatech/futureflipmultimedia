import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSchedule, scheduleTime } from "@/lib/events";
import { ticketStatus } from "./ticket-status";

export const memberTickets = cache(async (memberId: string) => {
  const db = await createClient();
  const [{ data, error }, schedule] = await Promise.all([
    db
      .from("event_passes")
      .select(
        "id,quantity,checked_at,voided_at,holder,created_at,event_id,tier_id,tier_name,price_sle,payment_method,checkout_mode,checkout_session,state,issued_at,demo,event_title,event_start,event_end,event_venue,event_cover,event_cancelled",
      )
      .eq("member_id", memberId)
      .order("created_at", { ascending: false }),
    getSchedule(),
  ]);
  if (error) throw new Error("Unable to load tickets");
  const events = new Map(
    schedule
      .filter((e): e is typeof e & { starts_at: string } => !!e.starts_at)
      .map((e) => [e.id, e]),
  );
  const now = scheduleTime();
  return data.map((pass) => {
    const live = events.get(pass.event_id);
    const event = live ?? {
      title: pass.event_title,
      starts_at: pass.event_start,
      ends_at: pass.event_end,
      venue: pass.event_venue,
      cover_path: pass.event_cover,
      cancelled: pass.event_cancelled,
    };
    const status = ticketStatus(pass.state, event, !!live, now);
    return {
      ...pass,
      event,
      ...status,
      ...(pass.voided_at
        ? { active: false, history: true, label: "Voided" }
        : {}),
      ...(pass.state === "rejected" && pass.issued_at
        ? { label: "Refunded" }
        : {}),
      ...(pass.checkout_mode && pass.state === "rejected"
        ? { label: "Checkout closed" }
        : {}),
      ...(pass.demo && status.active
        ? { active: false, label: "Preview" }
        : {}),
    };
  });
});
export type MemberTicket = Awaited<ReturnType<typeof memberTickets>>[number];
