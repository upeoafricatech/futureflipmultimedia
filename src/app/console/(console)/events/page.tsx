import { scheduleTime } from "@/lib/events";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage, AdminBtn, FilterTabs } from "@/components/admin/ui";
import { formatEventWhen, modeLabel } from "@/components/events/utils";
import { publicationState, eventState } from "@/lib/event-schedule";
import { catalogAction } from "../catalog/actions";
import { redirect } from "next/navigation";

async function move(id: string, trash: boolean) {
  "use server";
  const result = await catalogAction({
    resource: "events",
    op: trash ? "trash" : "restore",
    ids: [id],
  });
  if (!result.ok) redirect("/console/events?error=1");
}
export default async function EventsListPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const { status = "all", error: failed } = await searchParams;
  const staff = await getStaff();
  const edit = staff && staff.role !== "sales";
  const { data, error } = await (
    await createClient()
  )
    .from("events")
    .select(
      "id,slug,title,starts_at,ends_at,venue,mode,cancelled,deleted_at,published_at",
    )
    .order("starts_at");
  if (error) throw new Error("Unable to load events");
  const now = scheduleTime();
  const rows = data.map((row) => ({
    ...row,
    state: row.deleted_at ? "trash" : publicationState(row.published_at, now),
    phase: eventState(row, now),
  }));
  const tabs = ["all", "published", "scheduled", "draft", "trash"];
  const active = tabs.includes(status) ? status : "all";
  const pool = (key: string) =>
    rows.filter((e) => (key === "all" ? e.state !== "trash" : e.state === key));
  const visible = pool(active).sort(
    (a, b) => Number(a.phase === "Past") - Number(b.phase === "Past"),
  );
  return (
    <AdminPage
      title="Events & scheduling"
      action={
        edit ? (
          <AdminBtn href="/console/events/new" icon={<Plus />}>
            New event
          </AdminBtn>
        ) : undefined
      }
    >
      <FilterTabs
        active={active}
        items={tabs.map((key) => ({
          id: key,
          label: key[0].toUpperCase() + key.slice(1),
          count: pool(key).length,
          href: "/console/events?status=" + key,
        }))}
      />
      {failed && (
        <p role="alert">
          Could not move the event. Check the slug and try again.
        </p>
      )}
      <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-white">
        {!visible.length && (
          <li className="p-7 text-sm text-body">No events in this view</li>
        )}
        {visible.map((e) => (
          <li
            key={e.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div className="min-w-0 space-y-1 wrap-anywhere">
              <p className="text-xs font-semibold text-brand-700 capitalize">
                {e.state} · {e.phase}
              </p>
              <h2 className="text-lg font-semibold text-ink-900">{e.title}</h2>
              <p className="text-sm text-body">
                {formatEventWhen(e.starts_at, e.ends_at)} ·{" "}
                {e.venue || modeLabel(e.mode)}
              </p>
              {e.state === "scheduled" && e.published_at && (
                <p className="text-xs">
                  Publishes {formatEventWhen(e.published_at)}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 text-sm font-semibold text-brand-700 [&_a]:py-3">
              {edit && e.state !== "trash" && (
                <>
                  <Link href={"/console/events/" + e.id}>Edit</Link>
                  <Link href={"/console/events/" + e.id + "/attendees"}>
                    Attendees &amp; check-in
                  </Link>
                </>
              )}
              {e.state === "published" && (
                <>
                  <a href={"/events/" + e.slug}>View event</a>
                  {edit && (
                    <Link href={"/console/newsletter/compose?event=" + e.id}>
                      Prepare newsletter
                    </Link>
                  )}
                </>
              )}
              {edit && (
                <form action={move.bind(null, e.id, e.state !== "trash")}>
                  <button className="cursor-pointer py-3 text-body">
                    {e.state === "trash" ? "Restore" : "Trash"}
                  </button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}
