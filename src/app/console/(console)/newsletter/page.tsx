import { filters, sources } from "@/lib/newsletter";
import { createClient } from "@/lib/console-supabase/server";
import { AdminBtn, AdminPage, FilterTabs } from "@/components/admin/ui";
import { MailingList } from "@/components/admin/newsletter/MailingList";

const TABS = [
  { id: "subscribed", label: "Subscribed" },
  { id: "unsubscribed", label: "Unsubscribed" },
  { id: "all", label: "All" },
] as const;

type Search = { filter?: string; q?: string; source?: string; page?: string };

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const filter = TABS.some((tab) => tab.id === params.filter)
    ? (params.filter as (typeof TABS)[number]["id"])
    : "subscribed";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 254) : "";
  const { term, origin } = filters(q, params.source);
  const page = Math.min(
    100000,
    Math.max(1, parseInt(params.page ?? "1", 10) || 1),
  );
  const db = await createClient();
  function rows(status: string, head = false) {
    let query = db
      .from("newsletter_subscribers")
      .select("id,email,status,source,created_at,unsubscribed_at", {
        head,
        count: "exact",
      });
    if (term) query = query.ilike("email", "%" + term + "%");
    if (origin) query = query.eq("source", origin);
    if (status !== "all") query = query.eq("status", status);
    return query;
  }
  const [{ data, error }, active, inactive] = await Promise.all([
    rows(filter)
      .order("created_at", { ascending: false })
      .order("id")
      .range((page - 1) * 50, page * 50 - 1),
    rows("subscribed", true),
    rows("unsubscribed", true),
  ]);
  if (error || active.error || inactive.error)
    return (
      <p role="alert">Unable to load the mailing list. Refresh to try again.</p>
    );
  const counts = {
    subscribed: active.count ?? 0,
    unsubscribed: inactive.count ?? 0,
    all: (active.count ?? 0) + (inactive.count ?? 0),
  };
  const hrefFor = (id: string, n = 1) => {
    const sp = new URLSearchParams();
    if (id !== "subscribed") sp.set("filter", id);
    if (origin) sp.set("source", origin);
    if (n > 1) sp.set("page", String(n));
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `/console/newsletter?${qs}` : "/console/newsletter";
  };

  const exportHref =
    "/console/newsletter/export?" +
    new URLSearchParams({ status: filter, source: origin, q });

  return (
    <AdminPage
      title="Mailing list"
      hint="Filter by signup source or search by email."
    >
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <FilterTabs
          active={filter}
          items={TABS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            href: hrefFor(tab.id),
            count: counts[tab.id] ?? 0,
          }))}
        />
        <form
          action="/console/newsletter"
          method="get"
          className="grid grid-cols-[1fr_auto] items-center gap-2 sm:flex"
        >
          <select
            name="source"
            defaultValue={origin}
            aria-label="Signup source"
            className="col-span-full h-10 rounded-lg border border-line bg-white px-3 text-sm"
          >
            <option value="">All sources</option>
            {Object.entries(sources).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor="mailing-search" className="sr-only">
            Search addresses
          </label>
          <input
            id="mailing-search"
            name="q"
            defaultValue={q}
            placeholder="Search email"
            className="h-10 w-full min-w-0 rounded-[5px] border border-line bg-white px-3 text-sm text-ink-900 outline-none focus:border-brand-500 sm:w-56"
          />
          {filter !== "subscribed" ? (
            <input type="hidden" name="filter" value={filter} />
          ) : null}
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center rounded-[5px] border border-line bg-white px-3 text-[13px] font-medium text-ink-900 hover:bg-surface-3"
          >
            Search
          </button>
        </form>
      </div>
      <MailingList
        key={hrefFor(filter, page)}
        rows={data ?? []}
        exportHref={exportHref}
        empty={
          q ? "No addresses match this search." : "No addresses in this view."
        }
      />
      {(page > 1 || counts[filter] > 50) && (
        <div className="mt-4 flex items-center gap-4 text-sm">
          {page > 1 && (
            <AdminBtn href={hrefFor(filter, page - 1)} variant="ghost">
              Previous
            </AdminBtn>
          )}
          Page {page}
          {page * 50 < counts[filter] && (
            <AdminBtn href={hrefFor(filter, page + 1)}>Next</AdminBtn>
          )}
        </div>
      )}
    </AdminPage>
  );
}
