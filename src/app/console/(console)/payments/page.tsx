import { Monitor, PaymentViews, paymentOperations } from "./monitor";
import {
  SlidersHorizontal,
  Download,
  ReceiptText,
  Clock3,
  Undo2,
  Wallet,
} from "lucide-react";
import { notFound } from "next/navigation";
import { z } from "zod";
import {
  AdminPage,
  AdminBtn,
  FilterTabs,
  inputClass,
} from "@/components/admin/ui";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { amount, states, kinds } from "@/lib/customer-payments";
import { loadPayments } from "./data";
import { parseFilters, pathFor } from "./model";
import { PaymentTable } from "./table";

export default async function Payments({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const staff = await getStaff();
  const owner = staff?.role === "owner";
  if (!owner && !(await (await createClient()).rpc("can_review_payments")).data)
    notFound();
  const params = await searchParams;
  if (owner && (params.view === "sessions" || params.view === "webhooks"))
    return <Monitor params={params} />;
  const page = z.coerce
    .number()
    .int()
    .positive()
    .max(100000)
    .catch(1)
    .parse(params.page);
  const { data: f } = parseFilters(params);
  if (!f)
    return (
      <AdminPage title="Payments">
        <p role="alert">Check the date range and filters.</p>
        <AdminBtn href="/console/payments">Clear filters</AdminBtn>
      </AdminPage>
    );
  const data = await loadPayments(f, page);
  if (!data)
    return (
      <AdminPage title="Payments">
        <p role="alert">Payments could not load. Refresh to try again.</p>
      </AdminPage>
    );
  const { totals, counts, rows, count } = data;
  const operations = owner
    ? await paymentOperations(rows.map((r) => r.code))
    : undefined;
  const start = (page - 1) * 25;
  const key = pathFor(f, page);
  const tabs = [
    "",
    "review",
    "paid",
    "due",
    "pending",
    "rejected",
    "refunded",
    "cancelled",
  ] as const;
  return (
    <AdminPage
      title="Payments"
      hint={
        owner
          ? "Ticket, vote and Masterclass payments from members and guests."
          : "Manual payments awaiting your review."
      }
      action={
        owner && count > 0 ? (
          <a
            className="inline-flex min-h-10 items-center gap-2 rounded-[5px] border border-line bg-paper px-4 text-sm font-medium"
            download
            href={pathFor(f, 1, "/console/payments/export")}
          >
            <Download size={16} />
            Export CSV
          </a>
        ) : null
      }
    >
      <div className="min-w-0 space-y-4">
        {owner && <PaymentViews view="transactions" />}
        {owner &&
          (totals.length
            ? totals
            : [{ currency: "", gross: 0, review: 0, refunded: 0 }]
          ).map((t) => (
            <div
              key={t.currency}
              className="grid grid-cols-2 gap-3 xl:grid-cols-4"
            >
              {[
                { label: "Collected", value: t.gross, Icon: ReceiptText },
                {
                  label: "Awaiting verification",
                  value: t.review,
                  Icon: Clock3,
                },
                { label: "Refunded", value: t.refunded, Icon: Undo2 },
                {
                  label: "Net collected",
                  value: t.gross - t.refunded,
                  Icon: Wallet,
                },
              ].map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="rounded-control border border-line bg-paper p-4 last:bg-brand-50"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-body">
                    {label}
                    <Icon size={17} className="shrink-0 text-brand-600" />
                  </div>
                  <p className="mt-2 text-lg font-semibold tabular-nums wrap-anywhere sm:text-xl">
                    {t.currency ? amount(value, t.currency) : "—"}
                  </p>
                </div>
              ))}
            </div>
          ))}
        {owner && (
          <p className="text-xs text-muted">
            Totals cover orders created in the selected period across all
            statuses. Collected includes later refunds. Free, demo and sandbox
            orders are excluded.
          </p>
        )}
        {owner && (
          <FilterTabs
            active={f.status ?? "all"}
            items={tabs.map((status) => ({
              id: status || "all",
              label: status ? states[status] : "All",
              count: status
                ? (counts[status] ?? 0)
                : Object.values(counts).reduce((a, b) => a + b, 0),
              href: pathFor({ ...f, status: status || undefined }),
            }))}
          />
        )}
        <input
          id="payment-filters"
          type="checkbox"
          className="peer sr-only lg:hidden"
          key={"toggle-" + key}
          defaultChecked={
            !!(f.q || f.flag || f.kind || f.method || f.buyer || f.from || f.to)
          }
        />
        <label
          htmlFor="payment-filters"
          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-line bg-paper text-sm font-medium peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 lg:hidden"
        >
          <SlidersHorizontal size={16} /> Search and filters
        </label>
        <form
          key={"filters-" + key}
          className="hidden peer-checked:grid lg:grid min-w-0 grid-cols-1 items-end gap-3 rounded-control border border-line bg-paper p-4 text-xs text-body sm:grid-cols-2 xl:grid-cols-4"
        >
          {f.status && <input type="hidden" name="status" value={f.status} />}
          <label className="min-w-0">
            Search
            <input
              className={inputClass}
              type="search"
              name="q"
              placeholder="Customer, item or reference"
              defaultValue={f.q}
              maxLength={100}
            />
          </label>
          <label>
            Category
            <select className={inputClass} name="kind" defaultValue={f.kind}>
              <option value="">All categories</option>
              {Object.entries(kinds).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Customer
            <select className={inputClass} name="buyer" defaultValue={f.buyer}>
              <option value="">Members and guests</option>
              <option value="member">Member</option>
              <option value="guest">Guest</option>
            </select>
          </label>
          <label>
            Method
            <select
              className={inputClass}
              name="method"
              defaultValue={f.method}
            >
              <option value="">All methods</option>
              {[
                "Orange Web",
                "Orange Money",
                "Afrimoney",
                "Cash",
                "Monime",
              ].map((m) => (
                <option key={m} value={m}>
                  {m === "Orange Web"
                    ? "Orange Money online"
                    : m === "Orange Money"
                      ? "Orange Money offline"
                      : m}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0">
            From
            <input
              name="from"
              type="date"
              className={inputClass}
              defaultValue={f.from}
            />
          </label>
          <label className="min-w-0">
            To
            <input
              name="to"
              type="date"
              className={inputClass}
              defaultValue={f.to}
            />
          </label>
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="flag"
              value="yes"
              defaultChecked={!!f.flag}
              className="size-4 accent-brand-600"
            />
            Flagged only
          </label>
          <div className="flex gap-2">
            <AdminBtn type="submit">Filter</AdminBtn>
            <AdminBtn variant="ghost" href="/console/payments">
              Clear
            </AdminBtn>
          </div>
        </form>
        {(f.source || f.code) && (
          <AdminBtn variant="ghost" href="/console/payments">
            View all payments
          </AdminBtn>
        )}
        <PaymentTable
          key={key}
          rows={rows}
          owner={owner}
          operations={operations}
          selected={!!(f.source || f.code)}
        />
        <nav
          aria-label="Payment pages"
          className="flex flex-wrap items-center gap-2"
        >
          <p className="mr-auto text-sm text-body">
            {rows.length
              ? start + 1 + " to " + (start + rows.length) + " of " + count
              : "0 shown"}
          </p>
          {page > 1 && (
            <AdminBtn href={pathFor(f, page - 1)} variant="ghost">
              Previous
            </AdminBtn>
          )}
          {start + rows.length < count && (
            <AdminBtn href={pathFor(f, page + 1)} variant="ghost">
              Next
            </AdminBtn>
          )}
        </nav>
      </div>
    </AdminPage>
  );
}
