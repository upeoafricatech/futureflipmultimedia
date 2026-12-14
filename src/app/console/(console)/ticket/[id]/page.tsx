import { notFound, redirect } from "next/navigation";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { z } from "zod";
export default async function Verify({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success || !(await getStaff())) notFound();
  const { data } = await (
    await createClient()
  )
    .from("event_passes")
    .select("event_id")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  redirect("/console/events/" + data.event_id + "/attendees?ticket=" + id);
}
