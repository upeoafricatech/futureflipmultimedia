import { notFound } from "next/navigation";
import { AdminBtn, AdminPage, AdminTable } from "@/components/admin/ui";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";

const pageSize = 25;
const timestamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Freetown",
  dateStyle: "medium",
  timeStyle: "medium",
});

const changeLabels = {
  member_role: "Member role",
  member_suspension: "Suspension",
  staff_role: "Staff role",
};

function valueLabel(change: keyof typeof changeLabels, value: string) {
  if (change === "member_role")
    return value === "true" ? "Member" : "No access";
  if (change === "member_suspension")
    return value === "true" ? "Suspended" : "Clear";
  return value === "pending" ? "No access" : value;
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  if ((await getStaff())?.role !== "owner") notFound();
  const rawPage = Number((await searchParams).page);
  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 100000
      ? rawPage
      : 1;
  const offset = (page - 1) * pageSize;
  const db = await createClient();
  const { data, error } = await db
    .from("account_audit")
    .select(
      "id, created_at, actor_email, subject_email, change_type, previous_value, new_value",
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize);

  return (
    <AdminPage
      title="Audit log"
      hint="Member and staff access changes. Times are shown in Freetown time."
    >
      {error ? (
        <p role="alert">Could not load the audit log. Refresh to try again.</p>
      ) : (
        <AdminTable
          headers={[
            "When",
            "Changed by",
            "Account",
            "Change",
            "Previous",
            "New",
          ]}
          empty="No account changes recorded."
          rows={(data ?? []).slice(0, pageSize).map((entry) => [
            <time
              key={entry.id}
              dateTime={entry.created_at}
              className="whitespace-nowrap"
            >
              {timestamp.format(new Date(entry.created_at))}
            </time>,
            entry.actor_email,
            entry.subject_email,
            changeLabels[entry.change_type],
            valueLabel(entry.change_type, entry.previous_value),
            valueLabel(entry.change_type, entry.new_value),
          ])}
        />
      )}
      <nav
        aria-label="Audit pages"
        className="mt-4 flex items-center justify-between gap-3"
      >
        <span className="text-sm text-body">Page {page}</span>
        <div className="flex gap-2">
          {page > 1 ? (
            <AdminBtn href={`/console/audit?page=${page - 1}`} variant="ghost">
              Previous
            </AdminBtn>
          ) : null}
          {data && data.length > pageSize && page < 100000 ? (
            <AdminBtn href={`/console/audit?page=${page + 1}`} variant="ghost">
              Next
            </AdminBtn>
          ) : null}
        </div>
      </nav>
    </AdminPage>
  );
}
