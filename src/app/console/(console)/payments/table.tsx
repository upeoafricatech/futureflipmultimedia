"use client";
import type { Operations } from "./operation-model";
import { OperationButton } from "./operation-button";
import { Fragment, useState, useTransition } from "react";
import { ChevronDown, TriangleAlert } from "lucide-react";
import {
  AdminBtn,
  EmptyRow,
  TableHead,
  Pill,
  inputClass,
  type PillTone,
} from "@/components/admin/ui";
import { Modal, Notice } from "@/components/admin/studio/controls";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { amount, kinds, states, paymentDate } from "@/lib/customer-payments";
import { decide } from "./actions";
import { type Row, minor } from "./model";
const tone: Record<string, PillTone> = {
  paid: "success",
  review: "warning",
  rejected: "danger",
  refunded: "brand",
};
const labels = {
  approve: "Confirm payment",
  reject: "Reject reference",
  refund: "Record refund",
};
type Action = keyof typeof labels;
function link(r: Row) {
  return r.kind === "ticket"
    ? "/console/ticket/" + r.source
    : r.kind === "class"
      ? "/console/enrolments?class=" + r.destination + "&record=" + r.source
      : "/console/voting?round=" + r.destination + "#" + r.destination;
}
function stamp(value: string) {
  return (
    new Date(value).toLocaleString("en-GB", {
      timeZone: "Africa/Freetown",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " GMT"
  );
}
function DecisionForm({
  row,
  action,
  close,
  saved,
}: {
  row: Row;
  action: Action;
  close: () => void;
  saved: (message: string) => void;
}) {
  const [busy, start] = useTransition(),
    [error, fail] = useState(""),
    [value, set] = useState("");
  const mismatch = action !== "reject" && !!value && minor(value) !== row.minor;
  const refund = action === "refund";
  return (
    <Modal
      open
      title={labels[action] + "?"}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <form
        className="space-y-4 text-sm wrap-anywhere"
        onSubmit={(e) => {
          e.preventDefault();
          if (busy || mismatch) return;
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          start(async () => {
            try {
              const result = await decide({
                code: row.code,
                revision: row.revision,
                action,
                value,
                reason: fields.reason ?? "",
                refund: fields.refund ?? "",
                checked: fields.checked === "on",
              });
              if (result.message) saved(result.message);
              else fail(result.error ?? "Could not save.");
            } catch {
              fail("Refresh to check the payment before trying again.");
            }
          });
        }}
      >
        <p>
          <strong>{row.title}</strong>
          <br />
          {row.email} · {amount(row.minor, row.currency)}
        </p>
        <p>
          {row.method} · {row.reference}
        </p>
        {refund && (
          <p className="rounded-control bg-brand-50 p-3">
            This records money already returned outside FutureFlip. It will{" "}
            {row.kind === "class"
              ? "remove class access"
              : row.kind === "ticket"
                ? "void the unused ticket"
                : "remove the vote from the tally"}
            . No money will be sent.
          </p>
        )}
        {action !== "reject" && (
          <label className="block">
            Amount {refund ? "returned" : "received"} ({row.currency})
            <input
              required
              inputMode="decimal"
              className={inputClass}
              value={value}
              onChange={(e) => set(e.target.value)}
              pattern="[0-9]{1,10}([.][0-9]{1,2})?"
            />
          </label>
        )}
        {mismatch && (
          <Notice>
            Amount mismatch. Check the transaction before proceeding.
          </Notice>
        )}
        {refund && (
          <label className="block">
            Refund reference
            <input
              name="refund"
              required
              minLength={3}
              maxLength={100}
              className={inputClass}
            />
          </label>
        )}
        {action !== "approve" && (
          <label className="block">
            Reason shown to the customer
            <textarea
              required
              minLength={3}
              maxLength={300}
              name="reason"
              className={inputClass}
            />
          </label>
        )}
        <label className="flex gap-2">
          <input
            type="checkbox"
            name="checked"
            required
            className="mt-1 size-4 shrink-0 accent-brand-600"
          />
          {refund
            ? "I verified that the refund was completed."
            : action === "reject"
              ? "I checked the reference and want to return it for correction."
              : "I matched the amount and reference against the payment records."}
        </label>
        {error && <Notice>{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-2">
          <AdminBtn variant="ghost" disabled={busy} onClick={close}>
            Go back
          </AdminBtn>
          <AdminBtn
            variant={action === "approve" ? "primary" : "danger"}
            disabled={busy || mismatch}
            type="submit"
          >
            {busy ? "Saving…" : labels[action]}
          </AdminBtn>
        </div>
      </form>
    </Modal>
  );
}
export function PaymentTable({
  rows,
  operations,
  owner,
  selected,
}: {
  rows: Row[];
  operations?: Operations;
  owner: boolean;
  selected: boolean;
}) {
  const [open, toggle] = useState(selected ? rows[0]?.code : "");
  const [choice, choose] = useState<{ row: Row; action: Action } | null>(null);
  const [message, notify] = useState("");
  return (
    <div className="min-w-0 space-y-3">
      {message && (
        <Notice tone={message.includes("could not") ? "error" : "ok"}>
          {message}
        </Notice>
      )}
      <div className="overflow-x-auto rounded-[5px] border border-line bg-paper">
        <table className="w-full text-left text-sm max-lg:block max-lg:[&_thead]:sr-only lg:min-w-[900px]">
          <TableHead
            headers={[
              "Transaction",
              "Customer",
              "Category",
              "Method",
              "Amount",
              "Status",
              "Created",
            ]}
          />
          <tbody className="max-lg:block">
            {!rows.length && (
              <EmptyRow colSpan={7}>
                No payments to show. Check your filters or return when an order
                is placed.
              </EmptyRow>
            )}
            {rows.map((r) => {
              const op = operations?.[r.code];
              const active = open === r.code;
              const review = r.status === "review";
              const settled = r.status === "paid" || r.status === "refunded";
              return (
                <Fragment key={r.code}>
                  <tr className="border-b border-line align-top last:border-0 max-lg:grid max-lg:grid-cols-2 max-lg:items-center max-lg:gap-2 max-lg:p-4 lg:*:px-4 lg:*:py-4">
                    <td className="wrap-anywhere max-lg:col-span-2 lg:max-w-52">
                      <strong>{r.title}</strong>
                      <p className="text-xs text-body">{r.code}</p>
                      <button
                        type="button"
                        aria-expanded={active}
                        className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                        onClick={() => toggle(active ? "" : r.code)}
                      >
                        {active
                          ? "Close"
                          : review
                            ? "Quick review"
                            : "View details"}
                        <ChevronDown
                          size={14}
                          className={active ? "rotate-180" : ""}
                        />
                      </button>
                      {(r.duplicate || r.mismatch) && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-brand-700">
                          <TriangleAlert size={15} />
                          Flagged
                        </span>
                      )}
                    </td>
                    <td className="wrap-anywhere max-lg:col-span-2 lg:max-w-52">
                      {r.customer || r.email || "Unavailable"}
                      {r.customer && (
                        <p className="text-xs text-body">{r.email}</p>
                      )}
                      <span className="text-xs text-muted">
                        {r.guest ? "Guest" : "Member"}
                      </span>
                    </td>
                    <td>{kinds[r.kind]}</td>
                    <td>
                      {r.method ? (
                        <PaymentMethod method={r.method} />
                      ) : (
                        "Not selected"
                      )}
                    </td>
                    <td className="font-medium tabular-nums">
                      {amount(r.minor, r.currency)}
                    </td>
                    <td>
                      <Pill tone={tone[r.status]}>{states[r.status]}</Pill>
                    </td>
                    <td className="text-xs text-body">
                      {paymentDate(r.created)}
                    </td>
                  </tr>
                  {active && (
                    <tr className="border-b border-line bg-surface-2 max-lg:block">
                      <td
                        colSpan={7}
                        className="space-y-4 p-4 wrap-anywhere max-lg:block"
                      >
                        <p>
                          Payment reference{" "}
                          <strong className="select-all">
                            {r.reference || "Not supplied"}
                          </strong>
                        </p>
                        {r.duplicate && (
                          <Notice>
                            This reference also appears on another payment.
                            Verify the payer before confirming. A settled
                            reference cannot be reused.
                          </Notice>
                        )}
                        {r.mismatch && op?.state !== "exception" && (
                          <Notice>
                            Order missing or amount mismatch. Check the original
                            record.
                          </Notice>
                        )}
                        {r.locked && (
                          <p>{r.locked}. Manual changes are unavailable.</p>
                        )}
                        {owner && op?.attempt && (
                          <div className="space-y-2 rounded-control border border-line bg-paper p-3 text-sm">
                            <p className="font-semibold capitalize">
                              {r.method === "Orange Web"
                                ? "Orange Money"
                                : "Monime"}{" "}
                              · {op.mode} · {op.state}
                            </p>
                            <p className="select-all text-xs">
                              {op.session ?? "No provider session yet"}
                            </p>
                            {op.resolved && (
                              <p className="text-xs">
                                Resolved {stamp(op.resolved)}
                              </p>
                            )}
                            {op.session && (
                              <AdminBtn
                                variant="ghost"
                                href={
                                  "/console/payments?view=webhooks&mode=" +
                                  op.mode +
                                  "&q=" +
                                  encodeURIComponent(op.session)
                                }
                              >
                                Webhook history
                              </AdminBtn>
                            )}
                          </div>
                        )}
                        <ol className="grid gap-1 text-xs text-body">
                          <li>Created · {stamp(r.created)}</li>
                          {r.previous.map((v, i) => (
                            <li key={i}>
                              {states[v.status]} · {v.method} {v.reference} ·
                              until {stamp(v.changedAt)}
                            </li>
                          ))}
                          {r.history.map((v, i) => (
                            <li key={i}>
                              <strong>{states[v.status]}</strong> ·{" "}
                              {stamp(v.stamp)} · {v.reviewer || "System"}{" "}
                              {v.reason}{" "}
                              {v.refundRef &&
                                " · Refund reference " + v.refundRef}
                            </li>
                          ))}
                          {op?.history.map((a, i) => (
                            <li key={"op" + i}>
                              {stamp(a.created_at)} ·{" "}
                              {a.actor_email ?? "Provider"} ·{" "}
                              {a.category === "check"
                                ? "Status check"
                                : a.category === "receipt"
                                  ? "Receipt resend"
                                  : "Webhook"}{" "}
                              · {a.result}
                            </li>
                          ))}
                          {!r.history.length && r.paid && (
                            <li>Paid · {stamp(r.paid)}</li>
                          )}
                          {!r.history.length && r.refunded && (
                            <li>Refunded · {stamp(r.refunded)}</li>
                          )}
                        </ol>
                        <div className="flex flex-wrap gap-2">
                          {owner &&
                            op?.state === "pending" &&
                            op.session &&
                            op.attempt && (
                              <OperationButton
                                input={{ action: "check", target: op.attempt }}
                              />
                            )}
                          {owner && settled && r.email && (
                            <OperationButton
                              input={{
                                action: "receipt",
                                target: r.code,
                                revision: r.revision,
                              }}
                              recipient={r.email}
                            />
                          )}
                          {!r.locked && review && (
                            <>
                              <AdminBtn
                                disabled={r.mismatch}
                                onClick={() =>
                                  choose({ row: r, action: "approve" })
                                }
                              >
                                Confirm payment
                              </AdminBtn>
                              <AdminBtn
                                variant="ghost"
                                onClick={() =>
                                  choose({ row: r, action: "reject" })
                                }
                              >
                                Reject reference
                              </AdminBtn>
                            </>
                          )}
                          {owner && settled && (
                            <a
                              download
                              className="rounded-control bg-brand-600 px-4 py-2 font-medium text-paper"
                              href={"/console/payments/receipt?code=" + r.code}
                            >
                              Download receipt (PDF)
                            </a>
                          )}
                          <AdminBtn variant="ghost" href={link(r)}>
                            Open{" "}
                            {r.kind === "class"
                              ? "enrolment"
                              : r.kind === "vote"
                                ? "voting round"
                                : "ticket"}
                          </AdminBtn>
                          {owner &&
                            r.status === "paid" &&
                            !r.locked &&
                            !r.mismatch && (
                              <AdminBtn
                                variant="danger"
                                onClick={() =>
                                  choose({ row: r, action: "refund" })
                                }
                              >
                                Record refund
                              </AdminBtn>
                            )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {choice && (
        <DecisionForm
          {...choice}
          close={() => choose(null)}
          saved={(m) => {
            choose(null);
            notify(m);
            toggle("");
          }}
        />
      )}
    </div>
  );
}
