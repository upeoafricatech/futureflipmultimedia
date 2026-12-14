import { canReview } from "../payments/data";
import { z } from "zod";
import {
  AdminPage,
  AdminBtn,
  FilterTabs,
  inputClass,
} from "@/components/admin/ui";
import { cleanQuery, withParams } from "@/components/admin/money/format";
import { createClient } from "@/lib/console-supabase/server";
import { Registrations } from "./registrations";
import { statuses } from "./decisions";

const filters = z.object({
  record: z.uuid().catch(""),
  class: z.uuid().catch(""),
  status: z.enum(Object.keys(statuses)).catch(""),
  q: z.string().catch(""),
  page: z.coerce.number().int().min(1).max(100000).catch(1),
});
const base = "/console/enrolments",
  size = 25;
export default async function Enrolments({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const db = await createClient();
  const { data: allowed, error } = await db.rpc("can_edit");
  if (!allowed)
    return (
      <AdminPage title="Enrolments">
        <p role="alert">
          {error
            ? "Unable to check permissions."
            : "Only editors and owners can review payments."}
        </p>
      </AdminPage>
    );
  const {
    record,
    class: id,
    status,
    q: raw,
    page,
  } = filters.parse(await searchParams);
  const q = cleanQuery(raw);
  const offset = (page - 1) * size;
  let request = db.from("enrollments").select("*", { count: "exact" });
  if (record) request = request.eq("id", record);
  if (id) request = request.eq("class_id", id);
  if (status) request = request.eq("status", status);
  if (q)
    request = request.or(
      ["member_name", "email", "reference"]
        .map((key) => key + ".ilike.%" + q + "%")
        .join(","),
    );
  const [people, classes] = await Promise.all([
    request
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + size - 1),
    db.from("masterclasses").select("id,title,status").order("title"),
  ]);
  if (people.error || classes.error)
    return (
      <AdminPage title="Enrolments">
        <p role="alert">Unable to load enrolments. Refresh to try again.</p>
      </AdminPage>
    );
  const count = people.count ?? 0;
  const href = (value: string, n = 1) =>
    withParams(base, {
      class: id,
      status: value,
      q,
      page: n > 1 ? String(n) : undefined,
    });
  return (
    <AdminPage
      title="Enrolments"
      hint="Track class places, payment status and access."
    >
      <div className="min-w-0 space-y-4">
        <FilterTabs
          active={status || "all"}
          items={[["", "All"], ...Object.entries(statuses)].map(
            ([key, label]) => ({
              id: key || "all",
              label,
              href: href(key),
              count: key === status ? count : undefined,
            }),
          )}
        />
        <form
          aria-label="Enrolment filters"
          method="get"
          className="flex flex-wrap gap-2"
        >
          {status && <input name="status" type="hidden" value={status} />}
          <label className="min-w-0 grow basis-64">
            <span className="sr-only">Name, email or reference</span>
            <input
              key={"query:" + q}
              name="q"
              type="search"
              maxLength={80}
              defaultValue={q}
              placeholder="Name, email or reference"
              className={inputClass}
            />
          </label>
          <select
            key={"class:" + id}
            name="class"
            aria-label="Class"
            defaultValue={id}
            className={inputClass + " min-w-0 basis-60 grow"}
          >
            <option value="">All classes</option>
            {classes.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <AdminBtn type="submit">Filter</AdminBtn>
          {(record || q || id || status) && (
            <AdminBtn href={base} variant="ghost">
              Clear
            </AdminBtn>
          )}
        </form>
        <Registrations
          reviewer={await canReview()}
          owner={(await db.rpc("is_owner")).data === true}
          key={"rows:" + href(status, page)}
          people={people.data}
          classes={classes.data}
          filtered={!!(record || id || q || status || page > 1)}
        />
        <nav
          aria-label="Enrolment pages"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="mr-auto text-sm text-body">
            {people.data.length
              ? offset +
                1 +
                " to " +
                (offset + people.data.length) +
                " of " +
                count
              : "0 shown"}
          </span>
          {page > 1 && (
            <AdminBtn
              variant="ghost"
              href={href(
                status,
                Math.max(1, Math.min(page - 1, Math.ceil(count / size))),
              )}
            >
              Previous
            </AdminBtn>
          )}
          {offset + size < count && (
            <AdminBtn variant="ghost" href={href(status, page + 1)}>
              Next
            </AdminBtn>
          )}
        </nav>
      </div>
    </AdminPage>
  );
}
