"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  Search,
  SlidersHorizontal,
  ReceiptText,
  Clock3,
  Undo2,
} from "lucide-react";
import { PaymentMethod } from "./PaymentMethod";
import {
  amount,
  kinds,
  states,
  totals,
  paymentDate,
  type Payment,
} from "@/lib/customer-payments";

const field =
  "min-h-11 min-w-0 w-full rounded-control border border-line bg-paper px-3 text-base";
const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-brand-700 px-5 text-sm font-semibold text-paper hover:bg-studio";
const initial = {
  query: "",
  kind: "",
  status: "",
  method: "",
  from: "",
  to: "",
};
const icons = { paid: ReceiptText, pending: Clock3, refunded: Undo2 };
function Transaction({
  row,
  guest,
  selected,
}: {
  row: Payment;
  guest: boolean;
  selected: boolean;
}) {
  const settled = row.status === "paid" || row.status === "refunded";
  const target = {
    class: "classes?session=",
    vote: "votes?round=",
    ticket: "tickets?ticket=",
  }[row.kind];
  return (
    <details open={selected || undefined} className="group">
      <summary className="grid min-h-20 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 p-4 hover:bg-surface-2 sm:gap-5 sm:p-5">
        <span className="grid gap-1 wrap-anywhere">
          <span className="text-xs text-body">
            {kinds[row.kind]} · {paymentDate(row.created)}
          </span>
          <strong className="font-semibold">{row.title}</strong>
          {row.method && (
            <span className="text-sm text-body">
              <PaymentMethod method={row.method} />
            </span>
          )}
        </span>
        <span className="grid justify-items-end gap-1 text-right text-sm sm:text-base">
          <strong className="font-semibold tabular-nums">
            {amount(row.minor, row.currency)}
          </strong>
          <span
            className={
              "rounded-pill px-2 py-1 text-xs font-semibold " +
              (row.status === "paid"
                ? "bg-surface-2 text-success"
                : row.status === "rejected" || row.status === "cancelled"
                  ? "bg-surface-3 text-body"
                  : row.status === "refunded"
                    ? "bg-brand-100 text-brand-700"
                    : "bg-mic-gold text-night")
            }
          >
            {states[row.status]}
          </span>
        </span>
        <ChevronDown size={17} className="group-open:rotate-180" />
      </summary>
      <div className="grid gap-4 bg-surface-2 p-4 text-sm sm:p-5">
        <dl className="grid gap-3 wrap-anywhere sm:grid-cols-2">
          {[
            ["Transaction ID", row.code],
            ["Payment reference", row.reference],
            ["Paid on", row.paid && paymentDate(row.paid)],
            ["Refunded on", row.refunded && paymentDate(row.refunded)],
          ].map(
            ([label, value]) =>
              value && (
                <div key={label}>
                  <dt className="text-body">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ),
          )}
        </dl>
        {row.reason && (
          <p className="wrap-anywhere">
            <strong>Reason</strong> {row.reason}
          </p>
        )}
        {row.status === "review" && (
          <p>Your payment is being reviewed. Please don’t pay again.</p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {settled && (
            <a
              className={action}
              download
              href={
                (guest ? "/guest" : "/dashboard/payments") +
                "/receipt?code=" +
                row.code
              }
            >
              <Download size={16} />
              Download {row.status === "refunded" ? "refund " : ""}receipt (PDF)
            </a>
          )}
          {!guest && (
            <Link
              className={settled ? "font-semibold text-brand-700" : action}
              href={"/dashboard/" + target + row.destination}
            >
              {row.status === "pending"
                ? "Resume checkout"
                : row.status === "due"
                  ? "Continue to payment"
                  : "View " + kinds[row.kind].toLowerCase()}
            </Link>
          )}
          <a
            className="underline underline-offset-4"
            href={
              "mailto:support@futureflipmultimedia.com?subject=Payment%20" +
              row.code
            }
          >
            Report a problem
          </a>
        </div>
      </div>
    </details>
  );
}

export function PaymentHistory({
  rows,
  guest,
  code,
}: {
  rows: Payment[];
  code?: string;
  guest: boolean;
}) {
  const [filters, set] = useState({ ...initial, query: code ?? "" }),
    [limit, show] = useState(10);
  if (!rows.length)
    return (
      <div className="grid justify-items-center gap-2 rounded-media border border-line bg-paper p-7 text-center">
        <ReceiptText className="text-brand-600" />
        <h2 className="text-xl font-semibold">No payments yet</h2>
        <p className="text-sm text-body">
          Your transactions and receipts will appear here. Free and demo orders
          are excluded.
        </p>
      </div>
    );
  const methods = Array.from(
    new Set(rows.flatMap((r) => (r.method ? [r.method] : []))),
  );
  function bind(key: keyof typeof filters) {
    return {
      value: filters[key],
      onChange: ({ target }: { target: { value: string } }) => {
        set({ ...filters, [key]: target.value });
        show(10);
      },
    };
  }
  const term = filters.query.trim().toLowerCase();
  const visible = rows.filter((r) => {
    const date = new Date(r.created).toISOString().slice(0, 10);
    return (
      (!filters.kind || filters.kind === r.kind) &&
      (!filters.status || filters.status === r.status) &&
      (!filters.method || filters.method === r.method) &&
      date >= filters.from &&
      (!filters.to || date <= filters.to) &&
      [r.title, r.code, r.reference, r.method]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  });
  return (
    <div className="min-w-0 space-y-5">
      {totals(rows).map((t) => (
        <div
          key={t.currency}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4"
        >
          {(["paid", "pending", "refunded"] as const).map((key) => {
            const Icon = icons[key];
            return (
              <div
                key={key}
                className={
                  "grid min-w-0 gap-2 rounded-media border border-line p-4 " +
                  (key === "paid"
                    ? "col-span-2 bg-brand-100 sm:col-span-1"
                    : "bg-paper")
                }
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-brand-700">
                  <Icon size={17} />
                  {key === "pending" ? "Pending" : states[key]}
                </div>
                <strong className="font-semibold tabular-nums wrap-anywhere sm:text-xl">
                  {amount(t[key], t.currency)}
                </strong>
              </div>
            );
          })}
        </div>
      ))}
      <section className="rounded-media border border-line bg-paper">
        <div className="space-y-3 p-4 sm:p-5">
          <h2 className="text-xl font-semibold">Transaction history</h2>
          <label className="relative block">
            <Search className="absolute top-3 left-3 text-body" size={18} />
            <input
              type="search"
              aria-label="Search payments"
              placeholder="Search by title or reference"
              className={field + " pl-10"}
              {...bind("query")}
            />
          </label>
          <details>
            <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-brand-700">
              <SlidersHorizontal size={16} />
              Filters
              <ChevronDown size={16} />
            </summary>
            <div className="grid min-w-0 grid-cols-1 gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
              <label>
                Category
                <select className={field} {...bind("kind")}>
                  <option value="">All categories</option>
                  {Object.entries(kinds).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select className={field} {...bind("status")}>
                  <option value="">All statuses</option>
                  {Object.entries(states).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Method
                <select className={field} {...bind("method")}>
                  <option value="">All methods</option>
                  {methods.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label>
                From
                <input
                  className={field}
                  type="date"
                  max={filters.to}
                  {...bind("from")}
                />
              </label>
              <label>
                To
                <input
                  className={field}
                  type="date"
                  min={filters.from}
                  {...bind("to")}
                />
              </label>
            </div>
          </details>
          {Object.values(filters).some(Boolean) && (
            <div className="flex justify-between text-sm">
              <span role="status">
                {visible.length} of {rows.length} transactions
              </span>
              <button
                className="font-semibold text-brand-700"
                onClick={() => {
                  set(initial);
                  show(10);
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
        <div className="divide-y divide-line border-t border-line">
          {visible.slice(0, limit).map((row) => (
            <Transaction
              selected={row.code === code}
              key={row.code}
              row={row}
              guest={guest}
            />
          ))}
          {!visible.length && (
            <p className="p-5 text-body">No matching payments.</p>
          )}
          {visible.length > limit && (
            <button
              className="min-h-12 w-full font-semibold text-brand-700"
              onClick={() => show(limit + 10)}
            >
              Show more payments
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
