"use client";
import { TurnstileField } from "@/components/security/TurnstileField";
import { useState, useTransition } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import {
  feeLabel,
  sessionTime,
  type Enrollment,
  type Session,
} from "@/lib/programmes";
import {
  PaymentChoices,
  PaymentMethod,
} from "@/components/billing/PaymentMethod";
import { methods } from "@/lib/voting";
import { register } from "./actions";
export function SessionCard({
  session: c,
  entry: e,
}: {
  session: Session;
  entry?: Enrollment;
}) {
  const [token, setToken] = useState("");
  const [busy, start] = useTransition();
  const [error, message] = useState("");
  function submit(data: unknown) {
    start(async () => {
      try {
        message(await register(data, token));
      } catch {
        message("Check your connection and try again.");
      }
    });
  }
  return (
    <article className="min-w-0 space-y-4 break-words rounded-xl border border-line bg-white p-5 sm:p-6">
      <p className="text-sm font-medium text-brand-600">
        {c.format === "live" ? "Live" : "Recording"} ·{" "}
        {sessionTime(c.starts_at)} · {feeLabel(c.fee, c.currency)}
      </p>

      <p className="text-body">{c.summary}</p>
      {!e ? (
        <>
          <TurnstileField
            action="class"
            onToken={setToken}
            resetSignal={busy ? 1 : 0}
          />
          <AdminBtn
            pending={busy}
            className="h-11"
            onClick={() =>
              submit({ kind: "join", id: c.id, revision: c.revision })
            }
          >
            {c.full_class
              ? "Join waitlist"
              : c.fee
                ? "Reserve a place"
                : "Join free"}
          </AdminBtn>
        </>
      ) : (
        <>
          <p className="border-t border-line pt-4 font-medium">
            {
              (
                {
                  pending: "Awaiting payment",
                  waitlisted: "On the waitlist",
                  submitted: "Payment under review",
                  confirmed: "Enrolment confirmed",
                  rejected: "Reference rejected. Check and resubmit.",
                  refunded: "Payment refunded",
                  cancelled: "Place cancelled",
                } as Record<string, string>
              )[e.status]
            }
          </p>
          {e.reference && (
            <p className="text-sm text-body">
              {e.method && <PaymentMethod method={e.method} />} · {e.reference}
            </p>
          )}
          {c.status === "archived" ? <p>Session archived</p> : null}

          {c.status !== "archived" && c.instructions && (
            <form
              className="grid gap-3 text-sm"
              onSubmit={(event) => {
                event.preventDefault();
                submit({
                  kind: "payment",
                  id: e.id,
                  ...Object.fromEntries(new FormData(event.currentTarget)),
                });
              }}
            >
              <p className="whitespace-pre-wrap">{c.instructions}</p>
              <PaymentChoices methods={methods} />
              <label>
                Transaction or receipt reference
                <input
                  name="reference"
                  className={inputClass}
                  required
                  minLength={3}
                  maxLength={100}
                />
              </label>
              <TurnstileField
                action="class"
                onToken={setToken}
                resetSignal={busy ? 1 : 0}
              />
              <AdminBtn pending={busy} type="submit" className="h-11">
                Submit for review
              </AdminBtn>
            </form>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </article>
  );
}
