import { z } from "zod";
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

const areas = [
  "access",
  "articles",
  "case_studies",
  "class_materials",
  "clients",
  "console_settings",
  "contestants",
  "course_lessons",
  "enrollments",
  "event_passes",
  "events",
  "experts",
  "invoices",
  "leads",
  "live_classes",
  "masterclasses",
  "media",
  "music_releases",
  "newsletter_campaigns",
  "newsletter_subscribers",
  "orders",
  "partners",
  "payment_operations",
  "payment_reviewers",
  "payments",
  "products",
  "show_pages",
  "videos",
  "votes",
  "voting_rounds",
  "youtube_slots",
] as const;
const filters = z.object({
  q: z.string().trim().max(120).catch(""),
  area: z.enum(areas).or(z.literal("")).catch(""),
  page: z.coerce.number().int().positive().max(100000).catch(1),
});
const readable = (field: string) =>
  field[0].toUpperCase() + field.slice(1).replaceAll("_", " ");
export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if ((await getStaff())?.role !== "owner") notFound();
  const { page, q, area } = filters.parse(await searchParams);
  const db = await createClient();
  const { data, error } = await db.rpc("console_audit", {
    p_query: q,
    p_area: area,
    p_offset: (page - 1) * pageSize,
  });
  const href = (n: number) =>
    "/console/audit?" + new URLSearchParams({ q, area, page: String(n) });
  const input =
    "min-w-0 rounded-[5px] border border-line bg-paper px-3 py-2 text-sm";
  return (
    <AdminPage
      title="Audit log"
      hint="Staff changes and account access history. Times are shown in Freetown time."
    >
      <form className="mb-4 flex flex-wrap items-center gap-2" method="get">
        <input
          type="search"
          name="q"
          maxLength={120}
          defaultValue={q}
          aria-label="Search activity"
          placeholder="Search by staff email, record or action"
          className={input + " grow"}
        />
        <select
          className={input}
          name="area"
          aria-label="Area"
          defaultValue={area}
        >
          <option value="">All areas</option>
          {areas.map((key) => (
            <option key={key} value={key}>
              {readable(key)}
            </option>
          ))}
        </select>
        <AdminBtn type="submit">Search</AdminBtn>
        {(area || q) && (
          <AdminBtn variant="ghost" href="/console/audit">
            Clear
          </AdminBtn>
        )}
      </form>
      {error ? (
        <p role="alert">Could not load the audit log. Refresh to try again.</p>
      ) : (
        <AdminTable
          minWidth={860}
          headers={[
            "When",
            "Changed by",
            "Area",
            "Record",
            "Action",
            "Changes",
          ]}
          empty={
            q || area
              ? "No matching activity."
              : "No staff changes recorded yet."
          }
          rows={(data ?? []).slice(0, pageSize).map((entry) => {
            const access =
              entry.area === "access"
                ? (entry.action as keyof typeof changeLabels)
                : null;
            const display = (value: string | null) =>
              value === null
                ? "None"
                : access
                  ? valueLabel(access, value)
                  : value;
            return [
              <time key={entry.id} dateTime={entry.created_at}>
                {timestamp.format(new Date(entry.created_at))}
              </time>,
              entry.actor_email,
              readable(entry.area),
              <span key={entry.id} className="block max-w-60 wrap-anywhere">
                {entry.subject}
                {entry.subject !== entry.subject_id && (
                  <span className="block text-xs text-body">
                    {entry.subject_id}
                  </span>
                )}
              </span>,
              access ? changeLabels[access] : entry.action,
              <div key={entry.id} className="max-w-72 wrap-anywhere">
                {entry.fields.length > 0 && (
                  <p className="text-xs text-body">
                    {entry.fields.map(readable).join(", ")}
                  </p>
                )}
                {entry.previous_value !== null || entry.new_value !== null ? (
                  <p>
                    {display(entry.previous_value)} → {display(entry.new_value)}
                  </p>
                ) : !entry.fields.length ? (
                  "No additional details"
                ) : null}
              </div>,
            ];
          })}
        />
      )}
      <nav
        aria-label="Audit pages"
        className="mt-4 flex items-center justify-between gap-3"
      >
        <span className="text-sm text-body">Page {page}</span>
        <div className="flex gap-2">
          {page > 1 && (
            <AdminBtn href={href(page - 1)} variant="ghost">
              Previous
            </AdminBtn>
          )}
          {data && data.length > pageSize && page < 100000 && (
            <AdminBtn href={href(page + 1)} variant="ghost">
              Next
            </AdminBtn>
          )}
        </div>
      </nav>
    </AdminPage>
  );
}
