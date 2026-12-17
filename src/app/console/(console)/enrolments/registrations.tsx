"use client";
import { Fragment, useState } from "react";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import {
  AdminBtn,
  EmptyRow,
  Pill,
  TableHead,
  type PillTone,
} from "@/components/admin/ui";
import { Modal, Notice } from "@/components/admin/studio/controls";
import { formatDay } from "@/components/admin/studio/format";
import { type Enrollment, feeLabel } from "@/lib/programmes";
import { reviewEnrollment } from "../programmes";
import { useMutation } from "../editor-controls";
import {
  availableActions,
  decisions,
  statuses,
  type Decision,
} from "./decisions";

const tones: Record<string, PillTone> = {
  submitted: "warning",
  pending: "brand",
  confirmed: "success",
  rejected: "danger",
  refunded: "ink",
};
const headers = ["Learner", "Masterclass", "Payment", "Status", "Registered"];
export function Registrations({
  reviewer,
  owner,
  people,
  classes,
  filtered,
}: {
  reviewer: boolean;
  owner: boolean;
  people: Enrollment[];
  classes: { id: string; title: string; status: string }[];
  filtered: boolean;
}) {
  const [open, setOpen] = useState("");
  const [choice, choose] = useState<{
    row: Enrollment;
    action: Decision;
  } | null>(null);
  const [feedback, notify] = useState("");
  const [attempted, setAttempted] = useState(false);
  const { error, busy, run } = useMutation();
  const courses = new Map(classes.map((c) => [c.id, c]));
  function submit() {
    if (!choice || busy) return;
    const { row, action } = choice;
    notify("");
    setAttempted(true);
    run(
      () =>
        reviewEnrollment({
          p_id: row.id,
          p_action: action,
          p_status: row.status,
        }),
      () => {
        notify("Enrolment updated for " + row.member_name + ".");
        choose(null);
        setOpen("");
      },
    );
  }
  return (
    <div className="space-y-3">
      {feedback && <Notice tone="ok">{feedback}</Notice>}
      <div className="overflow-x-auto rounded-[5px] border border-line bg-paper">
        <table className="w-full text-left text-sm max-md:block max-md:[&_thead]:sr-only md:min-w-[740px]">
          <TableHead headers={headers} />
          <tbody className="max-md:block">
            {!people.length && (
              <EmptyRow colSpan={headers.length}>
                {filtered
                  ? "No enrolments match these filters."
                  : "No enrolments yet."}
              </EmptyRow>
            )}
            {people.map((row) => {
              const course = courses.get(row.class_id);
              const options = availableActions(
                row.status,
                row.amount,
                course?.status,
              );
              const financial =
                row.method === "Monime" || row.method === "Orange Web"
                  ? owner
                  : options.some((a) =>
                      a === "refunded"
                        ? owner
                        : (a === "confirmed" || a === "rejected") && reviewer,
                    );
              const actions = options.filter(
                (a) => a === "admit" || a === "cancelled",
              );
              const expanded = open === row.id;
              const fee = feeLabel(row.amount, row.currency);
              return (
                <Fragment key={row.id}>
                  <tr className="border-b border-line align-top last:border-0 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-4 md:*:px-4 md:*:py-3">
                    <td className="wrap-anywhere max-md:col-span-2 md:max-w-56">
                      <p className="font-medium text-ink-900">
                        {row.member_name}
                      </p>
                      <p className="text-xs text-muted">{row.email}</p>
                      <button
                        className="mt-1 min-h-7 text-xs font-medium text-brand-600 hover:underline max-md:min-h-10"
                        aria-expanded={expanded}
                        aria-controls={expanded ? row.id : undefined}
                        disabled={busy}
                        onClick={() => setOpen(expanded ? "" : row.id)}
                      >
                        {expanded
                          ? "Close"
                          : actions.length || financial
                            ? "Quick edit"
                            : "View details"}
                      </button>
                    </td>
                    <td className="wrap-anywhere max-md:col-span-2 md:max-w-52">
                      {course?.title ?? "Class unavailable"}
                    </td>
                    <td className="wrap-anywhere">
                      <p className="font-medium">{fee}</p>
                      {row.method && (
                        <span className="text-xs text-body">
                          <PaymentMethod method={row.method} />
                        </span>
                      )}
                    </td>
                    <td>
                      <Pill tone={tones[row.status]}>
                        {(row.method === "Monime" ||
                          row.method === "Orange Web") &&
                        row.status === "submitted"
                          ? "Awaiting payment"
                          : (row.method === "Monime" ||
                                row.method === "Orange Web") &&
                              row.status === "rejected"
                            ? "Checkout closed"
                            : (statuses[row.status as keyof typeof statuses] ??
                              row.status)}
                      </Pill>
                    </td>
                    <td className="text-xs text-muted max-md:col-span-2">
                      <span className="md:hidden">Registered </span>
                      {formatDay(row.created_at)}
                    </td>
                  </tr>
                  {expanded && (
                    <tr
                      id={row.id}
                      className="border-b border-line bg-surface-2 max-md:block"
                    >
                      <td
                        colSpan={headers.length}
                        className="space-y-3 p-4 max-md:block"
                      >
                        <div className="flex flex-wrap gap-x-8 gap-y-2 text-body">
                          {row.reference && (
                            <p className="wrap-anywhere">
                              Reference{" "}
                              <strong className="select-all text-ink-900">
                                {row.reference}
                              </strong>
                            </p>
                          )}
                          {row.reviewed_at && (
                            <p>Reviewed {formatDay(row.reviewed_at)}</p>
                          )}
                          {!financial && !actions.length && (
                            <p>No changes available for this registration.</p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {financial && (
                            <AdminBtn
                              href={"/console/payments?source=" + row.id}
                            >
                              {row.method === "Monime" ||
                              row.method === "Orange Web" ||
                              row.status === "confirmed"
                                ? "View payment"
                                : "Review payment"}
                            </AdminBtn>
                          )}
                          {actions.map((action) => (
                            <AdminBtn
                              key={action}
                              variant={
                                action === "admit"
                                  ? "primary"
                                  : action === "cancelled"
                                    ? "danger"
                                    : "ghost"
                              }
                              onClick={() => {
                                setAttempted(false);
                                choose({ row, action });
                              }}
                            >
                              {decisions[action].label}
                            </AdminBtn>
                          ))}
                          <AdminBtn variant="ghost" onClick={() => setOpen("")}>
                            Done
                          </AdminBtn>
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
        <Modal
          open
          onClose={() => {
            if (!busy) choose(null);
          }}
          title={decisions[choice.action].label + "?"}
          footer={
            <>
              <AdminBtn
                variant="ghost"
                disabled={busy}
                onClick={() => choose(null)}
              >
                Go back
              </AdminBtn>
              <AdminBtn
                variant={
                  ["cancelled", "refunded", "rejected"].includes(choice.action)
                    ? "danger"
                    : "primary"
                }
                disabled={busy}
                onClick={submit}
              >
                {busy ? "Saving…" : decisions[choice.action].label}
              </AdminBtn>
            </>
          }
        >
          <div className="space-y-3 text-sm wrap-anywhere">
            <p>
              <strong>{choice.row.member_name}</strong> · {choice.row.email}
            </p>
            <p>
              {courses.get(choice.row.class_id)?.title} ·{" "}
              {feeLabel(choice.row.amount, choice.row.currency)}
            </p>
            {choice.row.reference && <p>Reference {choice.row.reference}</p>}
            <p>{decisions[choice.action].prompt}</p>
            {attempted && error && <Notice>{error}</Notice>}
          </div>
        </Modal>
      )}
    </div>
  );
}
