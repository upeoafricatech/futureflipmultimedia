import { Plus } from "lucide-react";
import { createClient } from "@/lib/console-supabase/server";
import { AdminBtn, AdminPage, FilterTabs } from "@/components/admin/ui";
import { ManageTable, type DeskItem } from "@/components/admin/ManageTable";
import { formatDay } from "@/components/admin/studio/format";
import { getStaff } from "@/lib/cms";

const PROVIDER_LABEL: Record<string, string> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  file: "File",
};

const TABS = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "draft", label: "Drafts" },
  { id: "trash", label: "Trash" },
] as const;

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status = "all" } = await searchParams;
  const staff = await getStaff();
  const canEdit = staff?.role === "owner" || staff?.role === "editor";
  const supabase = await createClient();
  const { data } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });
  const all = data ?? [];
  const activeRows = all.filter((row) => !row.deleted_at);
  const trashed = all.filter((row) => row.deleted_at);
  const active = TABS.some((tab) => tab.id === status) ? status : "all";
  const pool =
    active === "trash"
      ? trashed
      : activeRows.filter(
          (row) =>
            active === "all" ||
            (active === "live" ? Boolean(row.published_at) : !row.published_at),
        );
  const items: DeskItem[] = pool.map((row) => {
    return {
      id: row.id,
      title: row.title,
      path: "",
      editHref: `/console/videos/${row.id}`,
      viewHref: null,
      status: row.deleted_at ? "Trash" : row.published_at ? "Live" : "Draft",
      tone: row.deleted_at
        ? "warning"
        : row.published_at
          ? "success"
          : "neutral",
      updated: formatDay(row.deleted_at || row.updated_at),
      deleted: Boolean(row.deleted_at),
      details: [PROVIDER_LABEL[row.provider] ?? row.provider],
      quickName: row.title,
      quickSlug: "",
      quickLive: Boolean(row.published_at),
    };
  });
  const addBtn = canEdit ? (
    <AdminBtn href="/console/videos/new" icon={<Plus aria-hidden />}>
      Add video
    </AdminBtn>
  ) : null;

  return (
    <AdminPage
      title="Video library"
      hint="Published YouTube videos appear on public and member Watch. Manage live links under YouTube & live."
      action={addBtn}
    >
      <div className="space-y-4">
        <AdminBtn href="/console/broadcasts" variant="ghost">
          YouTube & live
        </AdminBtn>
        <FilterTabs
          active={active}
          items={TABS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            href:
              tab.id === "all"
                ? "/console/videos"
                : `/console/videos?status=${tab.id}`,
            count:
              tab.id === "trash"
                ? trashed.length
                : tab.id === "live"
                  ? activeRows.filter((row) => row.published_at).length
                  : tab.id === "draft"
                    ? activeRows.filter((row) => !row.published_at).length
                    : activeRows.length,
          }))}
        />
        <ManageTable
          resource="videos"
          items={items}
          canEdit={canEdit}
          headers={["Provider"]}
          hasSlug={false}
          hasLive
          nameLabel="Title"
          trashView={active === "trash"}
          empty={
            active === "trash"
              ? "Trash is empty."
              : all.length === 0
                ? "No manually added videos yet. Channel uploads are listed under YouTube & live."
                : "Nothing in this view."
          }
        />
      </div>
    </AdminPage>
  );
}
