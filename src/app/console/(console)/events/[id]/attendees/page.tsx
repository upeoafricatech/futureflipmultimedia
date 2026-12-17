import { scheduleTime } from "@/lib/events";
import { notFound } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/console-supabase/server";
import { AdminBtn, AdminPage } from "@/components/admin/ui";
import { AttendeesTable } from "@/components/admin/events/AttendeesTable";
import { getStaff } from "@/lib/cms";
import { formatEventWhen } from "@/components/events/utils";
import { attendee } from "@/lib/admission";
import { ticketStatus } from "@/lib/ticket-status";
import { tiers } from "@/lib/tickets";
import { canReview } from "../../../payments/data";
export default async function AttendeesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ticket?: string }>;
}) {
  const { id } = await params;
  const staff = await getStaff();
  if (!staff || !z.uuid().safeParse(id).success) notFound();
  const db = await createClient();
  const [{ data: e }, roster, inventory, finance] = await Promise.all([
    db
      .from("events")
      .select(
        "title,slug,starts_at,ends_at,cancelled,deleted_at,published_at,ticket_demo,ticket_tiers,capacity",
      )
      .eq("id", id)
      .maybeSingle(),
    db.rpc("event_roster", { p_event: id }),
    db.rpc("ticket_availability", { p_event: id }),
    canReview(),
  ]);
  if (!e) notFound();
  if (roster.error || inventory.error) throw Error("Unable to load attendees");
  const now = scheduleTime();
  const closed =
    e.ticket_demo ||
    !e.starts_at ||
    !ticketStatus(
      "issued",
      { ...e, starts_at: e.starts_at },
      !!e.published_at && !e.deleted_at && Date.parse(e.published_at) <= now,
      now,
    ).active;
  return (
    <AdminPage
      title={e.title}
      hint={
        e.starts_at
          ? formatEventWhen(e.starts_at, e.ends_at)
          : "Date to be announced"
      }
      action={
        <AdminBtn href="/console/events" variant="ghost">
          All events
        </AdminBtn>
      }
    >
      <AttendeesTable
        key={id}
        eventId={id}
        eventTitle={e.title}
        slug={e.slug}
        capacity={e.capacity}
        stock={tiers(e.ticket_tiers).map((t) => ({
          name: t.name,
          left:
            t.limit === null
              ? null
              : Math.max(
                  0,
                  t.limit -
                    Number(
                      inventory.data.find((i) => i.tier_id === t.id)
                        ?.reserved ?? 0,
                    ),
                ),
          limit: t.limit,
        }))}
        rows={z.array(attendee).parse(roster.data)}
        closed={closed}
        initial={(await searchParams).ticket}
        edit={staff.role !== "sales"}
        owner={staff.role === "owner"}
        finance={finance}
      />
    </AdminPage>
  );
}
