import { notFound } from "next/navigation";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage } from "@/components/admin/ui";
import { VideoEditor } from "@/components/admin/VideoEditor";
import { getStaff } from "@/lib/cms";

export default async function EditVideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const staff = await getStaff();
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("videos")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!row) notFound();
  return (
    <AdminPage title={row.title}>
      <VideoEditor initial={row} readOnly={staff?.role === "sales"} />
    </AdminPage>
  );
}
