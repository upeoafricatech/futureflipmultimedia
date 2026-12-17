import "server-only";
import Link from "next/link";
import { z } from "zod";
import {
  Activity,
  ArrowUpRight,
  Clock3,
  ShieldAlert,
  Webhook,
} from "lucide-react";
import { AdminBtn, AdminPage, inputClass } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { modes, type Mode } from "@/lib/monime";
import { paymentMode } from "@/lib/ticket-gateway";
import { amount } from "@/lib/customer-payments";
import { monitorReport, formatStamp, operations } from "./operation-model";
import { OperationButton } from "./operation-button";

const path = "/console/payments";
const monitorPath = (
  mode: Mode,
  view = "sessions",
  query = "",
  issues = false,
  page = 1,
) =>
  path +
  "?" +
  new URLSearchParams({
    mode,
    view,
    ...(query ? { q: query } : {}),
    ...(issues ? { issues: "yes" } : {}),
    page: String(page),
  });
export async function paymentOperations(codes: string[]) {
  if (!codes.length) return {};
  const { data } = await (
    await createClient()
  ).rpc("payment_operations", { p_codes: codes });
  return operations.safeParse(data).data;
}
async function report(
  mode: Mode,
  view: string,
  q = "",
  page = 1,
  issues = false,
) {
  const { data } = await (
    await createClient()
  ).rpc("gateway_monitor", {
    p_mode: mode,
    p_view: view,
    p_query: q,
    p_page: page,
    p_issues: issues,
  });
  return monitorReport.safeParse(data).data;
}
export function PaymentViews({
  view,
  mode = paymentMode(),
}: {
  view: string;
  mode?: Mode;
}) {
  return (
    <nav
      aria-label="Payment views"
      className="flex max-w-full flex-wrap gap-1 rounded-control border border-line bg-paper p-1 text-sm font-semibold sm:w-fit"
    >
      {[
        ["transactions", "Transactions"],
        ["sessions", "Online sessions"],
        ["webhooks", "Webhooks"],
      ].map(([id, label]) => (
        <Link
          key={id}
          aria-current={view === id ? "page" : undefined}
          className={
            "inline-flex min-h-11 grow items-center justify-center rounded-control px-3 " +
            (view === id
              ? "bg-brand-600 text-paper"
              : "text-body hover:bg-surface-2")
          }
          href={id === "transactions" ? path : monitorPath(mode, id)}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
export async function Diagnostics({ mode }: { mode: Mode }) {
  const info = await report(mode, "summary");
  return (
    <div className="space-y-3 border-t border-line py-5">
      <h3 className="flex items-center gap-2 font-semibold text-ink-900">
        <Activity size={17} />
        Diagnostics
      </h3>
      {info ? (
        <dl className="space-y-2 text-xs">
          <div>
            <dt>Last connection test</dt>
            <dd className="font-semibold capitalize">
              {info.test
                ? info.test.result + " · " + formatStamp(info.test.stamp)
                : "Not tested"}
            </dd>
          </div>
          <div>
            <dt>Last acknowledged webhook</dt>
            <dd className="font-semibold">
              {info.last ? formatStamp(info.last) : "None received"}
            </dd>
          </div>
          <div>
            <dt>Failed deliveries in 24 hours</dt>
            <dd className="font-semibold">{info.failed}</dd>
          </div>
        </dl>
      ) : (
        <p role="alert">Diagnostics unavailable</p>
      )}
      <OperationButton input={{ action: "test", target: mode }} />
      <p className="text-xs">
        Tests read access only. Complete a checkout to verify webhook delivery.
      </p>
      <Link
        className="inline-flex min-h-10 items-center gap-1 font-semibold text-brand-700"
        href={monitorPath(mode, "webhooks")}
      >
        Webhook history <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
export async function Monitor({
  params,
}: {
  params: Record<string, string | string[] | undefined>;
}) {
  const { mode, view, q, page, issues } = z
    .object({
      mode: modes.catch(paymentMode()),
      view: z.enum(["sessions", "webhooks"]).catch("sessions"),
      q: z.string().trim().max(150).catch(""),
      page: z.coerce.number().int().min(1).max(100000).catch(1),
      issues: z.literal("yes").optional().catch(undefined),
    })
    .parse(params);
  const issue = !!issues;
  const info = await report(mode, view, q, page, issue);
  const hooks = view === "webhooks";
  const href = (n: number) => monitorPath(mode, view, q, issue, n);
  return (
    <AdminPage
      title="Payments"
      action={
        <AdminBtn variant="ghost" href={"/console/billing?mode=" + mode}>
          Gateway settings
        </AdminBtn>
      }
    >
      <div className="min-w-0 space-y-4">
        <PaymentViews view={view} mode={mode} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            {hooks ? "Webhook history" : "Online sessions"}
          </h2>
          <nav
            aria-label="Environment"
            className="flex gap-1 rounded-control border border-line bg-paper p-1"
          >
            {modes.options.map((m) => (
              <Link
                key={m}
                className={
                  "rounded-control px-4 py-2.5 text-sm font-semibold capitalize " +
                  (mode === m ? "bg-brand-50 text-brand-700" : "text-body")
                }
                aria-current={mode === m ? "page" : undefined}
                href={monitorPath(m, view)}
              >
                {m}
              </Link>
            ))}
          </nav>
        </div>
        {!info ? (
          <p role="alert">Monitoring unavailable. Refresh to try again.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                {
                  title: "Pending sessions",
                  value: info.pending,
                  Icon: Clock3,
                },
                {
                  title: "Fulfilment exceptions",
                  value: info.exceptions,
                  Icon: ShieldAlert,
                },
                {
                  title: "Failed callbacks · 24h",
                  value: info.failed,
                  Icon: Webhook,
                },
                {
                  title: "Last acknowledged",
                  value: info.last ? formatStamp(info.last) : "No webhooks yet",
                  Icon: Activity,
                },
              ].map(({ title, value, Icon }) => (
                <div
                  key={title}
                  className="rounded-control border border-line bg-paper p-4 last:bg-brand-50"
                >
                  <div className="flex items-start justify-between gap-1 text-xs text-body">
                    {title}
                    <Icon size={16} className="shrink-0 text-brand-600" />
                  </div>
                  <p
                    className={
                      "mt-2 font-semibold tabular-nums " +
                      (typeof value === "string" ? "text-sm" : "text-xl")
                    }
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <form
              key={href(1)}
              className="flex flex-wrap items-center gap-3 rounded-control border border-line bg-paper p-3 text-sm"
            >
              <input type="hidden" name="mode" value={mode} />
              <input type="hidden" name="view" value={view} />
              <label className="min-w-0 grow basis-60">
                <span className="sr-only">Search activity</span>
                <input
                  type="search"
                  name="q"
                  maxLength={150}
                  defaultValue={q}
                  className={inputClass}
                  placeholder={
                    hooks
                      ? "Event, session or receipt"
                      : "Session, item or receipt"
                  }
                />
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-brand-600"
                  name="issues"
                  value="yes"
                  defaultChecked={issue}
                />
                {hooks ? "Failed, pending or flagged" : "Pending or flagged"}
              </label>
              <AdminBtn type="submit">Filter</AdminBtn>
              <AdminBtn variant="ghost" href={monitorPath(mode, view)}>
                Clear
              </AdminBtn>
            </form>
            {hooks && (
              <p className="text-xs text-body">
                Only signed checkout deliveries appear here. Each row shows the
                outcome at the time of delivery. A later retry can resolve an
                earlier failure.
              </p>
            )}
            <div className="divide-y divide-line rounded-control border border-line bg-paper">
              {!info.rows.length && (
                <p className="px-4 py-12 text-center text-sm text-body">
                  {q || issue || page > 1
                    ? "No matching activity."
                    : hooks
                      ? "No signed checkout webhooks received in this environment yet."
                      : "No online checkout sessions in this environment yet."}
                </p>
              )}
              {info.rows.slice(0, 20).map((r) => {
                const outcome = r.result ?? r.state ?? "unknown";
                const attempt = hooks ? r.attempt : r.id;
                return (
                  <details
                    key={r.id}
                    className="group min-w-0 text-sm wrap-anywhere"
                  >
                    <summary className="cursor-pointer p-4 hover:bg-surface-2">
                      <span className="inline-grid w-[calc(100%-1.5rem)] items-center gap-2 align-middle lg:grid-cols-[1fr_12rem_10rem]">
                        <span>
                          <strong>{r.title ?? "Unmatched session"}</strong>
                          <span className="mt-1 block text-xs text-body">
                            {hooks
                              ? r.event_name
                              : r.kind + " · " + amount(r.minor ?? 0, "SLE")}
                            {r.repeated ? " · Redelivery" : ""}
                          </span>
                        </span>
                        <time
                          className="text-xs text-body"
                          dateTime={r.created_at}
                        >
                          {formatStamp(r.created_at)}
                        </time>
                        <span
                          className={
                            "w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize " +
                            (["failed", "exception"].includes(outcome)
                              ? "bg-surface-2 text-red-700"
                              : outcome === "completed"
                                ? "bg-surface-2 text-success"
                                : "bg-brand-50 text-brand-700")
                          }
                        >
                          {outcome}
                        </span>
                      </span>
                    </summary>
                    <div className="space-y-3 bg-surface-2 p-4">
                      <dl className="grid gap-3 text-xs sm:grid-cols-2">
                        {Object.entries({
                          "Checkout session":
                            r.session_id ?? "Not yet connected",
                          "Receipt reference": r.code,
                          "Event ID": r.event_id,
                          "Current session state": r.state,
                          Resolved: r.resolved_at && formatStamp(r.resolved_at),
                          "Last owner check":
                            r.last_check &&
                            r.last_check.result +
                              " · " +
                              formatStamp(r.last_check.stamp),
                        }).map(
                          ([label, v]) =>
                            v && (
                              <div key={label}>
                                <dt className="font-semibold">{label}</dt>
                                <dd className="mt-1 select-all text-body">
                                  {v}
                                </dd>
                              </div>
                            ),
                        )}
                      </dl>
                      {r.state === "exception" && (
                        <p>
                          Payment received. Check product availability and
                          contact the buyer before any adjustment.
                        </p>
                      )}
                      {!r.session_id && (
                        <p>
                          Checkout has no provider session. The buyer can resume
                          or cancel from their order.
                        </p>
                      )}
                      <div className="flex flex-wrap items-start gap-2">
                        {attempt && r.state === "pending" && r.session_id && (
                          <OperationButton
                            input={{ action: "check", target: attempt }}
                          />
                        )}
                        {r.code && (
                          <AdminBtn
                            href={path + "?code=" + r.code}
                            variant="ghost"
                          >
                            View transaction
                          </AdminBtn>
                        )}
                        {!hooks && r.session_id && (
                          <AdminBtn
                            href={monitorPath(mode, "webhooks", r.session_id)}
                            variant="ghost"
                          >
                            View webhooks
                          </AdminBtn>
                        )}
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
            <nav
              className="flex items-center gap-2 text-sm"
              aria-label="Activity pages"
            >
              <span className="mr-auto">Page {page}</span>
              {page > 1 && (
                <AdminBtn variant="ghost" href={href(page - 1)}>
                  Previous
                </AdminBtn>
              )}
              {info.rows.length > 20 && (
                <AdminBtn variant="ghost" href={href(page + 1)}>
                  Next
                </AdminBtn>
              )}
            </nav>
          </>
        )}
      </div>
    </AdminPage>
  );
}
