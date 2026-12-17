import { offlineOptions } from "@/lib/offline-server";
import { getStaff } from "@/lib/cms";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/ui";
import { EventEditor } from "@/components/admin/EventEditor";

export default async function NewEventPage() {
  const staff = await getStaff();
  if (!staff || staff.role === "sales") notFound();
  return (
    <AdminPage title="New event">
      <EventEditor offline={await offlineOptions()} />
    </AdminPage>
  );
}
