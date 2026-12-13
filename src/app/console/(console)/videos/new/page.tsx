import { redirect } from "next/navigation";
import { AdminPage } from "@/components/admin/ui";
import { VideoEditor } from "@/components/admin/VideoEditor";
import { getStaff } from "@/lib/cms";

export default async function NewVideoPage() {
  const staff = await getStaff();
  if (staff?.role === "sales") redirect("/console/videos");
  return (
    <AdminPage title="Add video">
      <VideoEditor />
    </AdminPage>
  );
}
