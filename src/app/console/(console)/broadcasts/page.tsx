import { getStaff } from "@/lib/cms";
import { watchChannel } from "@/lib/youtube-server";
import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { Broadcasts } from "./broadcasts";

export default async function BroadcastPage() {
  const [staff, channel] = await Promise.all([getStaff(), watchChannel()]);
  return (
    <AdminPage
      title="YouTube & live"
      hint="Manage the Watch page and homepage player."
      action={
        <AdminBtn href="/watch" variant="ghost">
          View Watch
        </AdminBtn>
      }
    >
      {channel.error ? (
        <p role="alert">
          Unable to load the published lineup. Refresh before editing.
        </p>
      ) : (
        <Broadcasts
          feed={channel.feed}
          live={channel.live}
          featured={channel.featured}
          canEdit={staff?.role === "owner" || staff?.role === "editor"}
        />
      )}
    </AdminPage>
  );
}
