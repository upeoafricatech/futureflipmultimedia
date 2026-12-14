"use client";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { useState } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { type Enrollment, feeLabel } from "@/lib/programmes";
import { reviewEnrollment } from "../programmes";
import { Filter, panel, pill, useMutation } from "../editor-controls";

const statuses: Record<string, string> = {
  pending: "Awaiting payment",
  submitted: "Review payment",
  confirmed: "Confirmed",
  rejected: "Reference rejected",
  waitlisted: "Waitlisted",
  cancelled: "Cancelled",
  refunded: "Refunded",
};
export function Registrations({
  people,
  classes,
  initial,
  filter,
}: {
  people: Enrollment[];
  classes: { id: string; title: string; status: string }[];
  initial: string;
  filter: string;
}) {
  const [id, select] = useState(initial);
  const [status, setStatus] = useState(filter);
  const [query, search] = useState("");
  const { error, busy, run } = useMutation();
  const visible = people.filter(
    (e) =>
      (!id || e.class_id === id) &&
      (!status || status === e.status) &&
      [e.email, e.member_name, e.reference]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className={panel}>
      <div className="grid gap-3 p-4 lg:grid-cols-3">
        <Filter
          value={query}
          onChange={search}
          label="Name, email or reference"
        />
        <select
          aria-label="Class"
          className={inputClass}
          value={id}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {Object.entries(statuses).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="p-4 text-red-700">
          {error}
        </p>
      )}
      {!visible.length && (
        <p className="p-10 text-center text-body">
          No enrolments {people.length ? "match these filters" : "yet"}
        </p>
      )}
      {visible.map((e) => {
        const course = classes.find((c) => c.id === e.class_id);
        const button = (
          action: string,
          label: string,
          question = label + "?",
        ) => (
          <AdminBtn
            disabled={busy}
            variant={
              ["confirmed", "admit"].includes(action) ? "primary" : "ghost"
            }
            onClick={() => {
              if (window.confirm(question))
                run(() =>
                  reviewEnrollment({
                    p_id: e.id,
                    p_action: action,
                    p_status: e.status,
                  }),
                );
            }}
          >
            {label}
          </AdminBtn>
        );
        return (
          <article
            key={e.id}
            className="grid gap-4 p-5 text-sm lg:grid-cols-[1fr_1fr_1fr]"
          >
            <div className="min-w-0 break-words">
              <h2 className="text-base font-semibold">{e.member_name}</h2>
              <p>{e.email}</p>
              <p className="mt-2 text-body">
                {course?.title} · {e.created_at.slice(0, 10)}
              </p>
            </div>
            <div className="min-w-0 break-words">
              <span className={pill}>{statuses[e.status]}</span>
              <p className="mt-2 font-medium">
                {feeLabel(e.amount, e.currency)}{" "}
                {e.method && <PaymentMethod method={e.method} />}
              </p>
              {e.reference && <p>Reference {e.reference}</p>}
              {e.reviewed_at && (
                <p className="text-xs text-muted">
                  Reviewed {e.reviewed_at.slice(0, 10)}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              {e.status === "submitted" && (
                <>
                  {button(
                    "confirmed",
                    "Confirm payment",
                    "Have you verified receipt of " +
                      feeLabel(e.amount, e.currency) +
                      " for " +
                      e.email +
                      "?",
                  )}
                  {button("rejected", "Reject reference")}
                </>
              )}
              {e.status === "waitlisted" && button("admit", "Offer seat")}
              {((e.status === "confirmed" && !e.amount) ||
                ["pending", "rejected", "waitlisted"].includes(e.status)) &&
                button("cancelled", "Cancel place")}
              {e.status === "confirmed" &&
                e.amount > 0 &&
                button(
                  "refunded",
                  "Record refund",
                  "Confirm you already refunded this payment outside FutureFlip. This removes access.",
                )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
