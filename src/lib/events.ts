import { offlineOptions } from "@/lib/offline-server";
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/console-supabase/server";
import { createClient } from "@/lib/supabase/server";
import { ticketCheckoutMethods } from "./tickets";
import { eventState } from "@/lib/event-schedule";

// One publication cutoff for every event query and label in a request.
export const scheduleTime = cache(() => Date.now());
const columns =
  "id,slug,ticket_demo,title,summary,category,mode,venue,cover_path,starts_at,ends_at,cancelled,updated_at,published_at";
export const getSchedule = cache(async () => {
  await connection();
  const { data, error } = await createPublicClient()
    .from("events")
    .select(`${columns},ticket_tiers,registration_closes_at`)
    .is("deleted_at", null)
    .lte("published_at", new Date(scheduleTime()).toISOString())
    .order("starts_at");
  if (error) throw new Error("Unable to load event schedule");
  return data;
});
export const getEvent = cache(async (slug: string) => {
  await connection();
  const { data, error } = await createPublicClient()
    .from("events")
    .select(
      `${columns},ticket_tiers,ticket_methods,ticket_instructions,body,speakers,agenda,gallery,registration_closes_at,action_url,meta_title,meta_description`,
    )
    .eq("slug", slug)
    .is("deleted_at", null)
    .lte("published_at", new Date(scheduleTime()).toISOString())
    .maybeSingle();
  if (error) throw new Error("Unable to load event");
  return data;
});

// Recheck the organiser's current selection on submission. Hosted orders
// are checked separately by beginHosted and the reservation RPC.
export async function manualTicketEnabled(id: string, method?: string) {
  if (!method || method === "Monime" || method === "Orange Web") return false;
  const { data } = await createPublicClient()
    .from("events")
    .select("ticket_methods,ticket_instructions,ticket_demo")
    .eq("id", id)
    .is("deleted_at", null)
    .lte("published_at", new Date(scheduleTime()).toISOString())
    .maybeSingle();
  return (
    !!data &&
    !data.ticket_demo &&
    ticketCheckoutMethods(
      data.ticket_methods,
      false,
      false,
      data.ticket_instructions,
      await offlineOptions(),
    ).includes(method)
  );
}

export const eventInbox = cache(async (memberId: string) => {
  const db = await createClient();
  const [events, { data, error }] = await Promise.all([
    getSchedule(),
    db.from("event_reads").select("event_id,version").eq("member_id", memberId),
  ]);
  if (error) throw new Error("Unable to load notification history");
  const seen = new Map(data.map((r) => [r.event_id, r.version]));
  return events
    .filter(
      (e) => eventState({ ...e, cancelled: false }, scheduleTime()) !== "Past",
    )
    .map((e) => ({
      ...e,
      unread: seen.get(e.id) !== e.updated_at,
      changed: seen.has(e.id) && seen.get(e.id) !== e.updated_at,
    }));
});
