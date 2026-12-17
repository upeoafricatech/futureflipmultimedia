import { checkoutOptions } from "@/lib/ticket-gateway";
import { offlineOptions } from "@/lib/offline-server";
import { getStaff } from "@/lib/cms";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/ui";
import { EventEditor } from "@/components/admin/EventEditor";

export default async function NewEventPage() {
  const staff = await getStaff();
  if (!staff || staff.role === "sales") notFound();
  const [offline, mode] = await Promise.all([
    offlineOptions(),
    checkoutOptions(),
  ]);
  return (
    <AdminPage title="New event">
      <EventEditor offline={offline} online={mode} />
    </AdminPage>
  );
}
