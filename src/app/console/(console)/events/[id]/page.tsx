import { checkoutOptions } from "@/lib/ticket-gateway";
import { offlineOptions } from "@/lib/offline-server";
import { notFound } from "next/navigation";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { EventEditor } from "@/components/admin/EventEditor";
export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const staff = await getStaff();
  if (!staff || staff.role === "sales") notFound();
  const { id } = await params;
  const { data } = await (
    await createClient()
  )
    .from("events")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (!data) notFound();
  const [offline, mode] = await Promise.all([
    offlineOptions(),
    checkoutOptions(),
  ]);
  return (
    <AdminPage
      title={data.title}
      action={
        <AdminBtn variant="ghost" href={"/console/events/" + id + "/attendees"}>
          Attendees &amp; check-in
        </AdminBtn>
      }
    >
      <EventEditor offline={offline} online={mode} initial={data} />
    </AdminPage>
  );
}
