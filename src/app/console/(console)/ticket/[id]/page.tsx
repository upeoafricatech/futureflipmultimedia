import { ticketStatus } from "@/lib/ticket-status";
import { scheduleTime } from "@/lib/events";
import { notFound } from "next/navigation";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage, Panel } from "@/components/admin/ui";
import { PassRow } from "../../events/passes";
import { formatEventWhen } from "@/components/events/utils";
import { z } from "zod";

export default async function Verify({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const staff = await getStaff();
  const { id } = await params;
  if (!staff || !z.uuid().safeParse(id).success) notFound();
  const db = await createClient();
  const { data: p } = await db
    .from("event_passes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();
  const { data: e } = await db
    .from("events")
    .select("title,starts_at,ends_at,cancelled,published_at,deleted_at")
    .eq("id", p.event_id)
    .maybeSingle();
  if (!e) notFound();
  const now = scheduleTime();
  const listed =
    !e.deleted_at && !!e.published_at && Date.parse(e.published_at) <= now;
  const valid =
    listed &&
    !e.cancelled &&
    !!e.starts_at &&
    !ticketStatus(p.state, { ...e, starts_at: e.starts_at }, listed, now).ended;
  return (
    <AdminPage title="Verify ticket">
      <Panel title={e.title}>
        <p>{formatEventWhen(e.starts_at, e.ends_at)}</p>
        {(!valid || (await searchParams).error) && (
          <p role="alert" className="text-red-700">
            Check-in unavailable. Verify event and ticket status.
          </p>
        )}
        <PassRow pass={p} edit={!!valid && staff.role !== "sales"} scan />
      </Panel>
    </AdminPage>
  );
}
