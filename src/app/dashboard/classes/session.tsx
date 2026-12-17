"use client";
import { TurnstileField } from "@/components/security/TurnstileField";
import { paymentOptions, type Offline } from "@/lib/offline";
import { useState, useTransition } from "react";
import { AdminBtn } from "@/components/admin/ui";
import {
  feeLabel,
  sessionTime,
  type Enrollment,
  type Session,
} from "@/lib/programmes";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { CheckoutChoices } from "@/components/billing/CheckoutChoices";
import { launchCheckout } from "@/components/billing/hosted-actions";
import type { Mode } from "@/lib/monime";

import { register } from "./actions";
export function SessionCard({
  session: c,
  offline,
  mode,
  entry: e,
}: {
  session: Session;
  offline: Offline;
  mode: Mode | null;
  entry?: Enrollment;
}) {
  const [manual, choose] = useState("");
  const options = paymentOptions(!!mode, offline, e?.currency !== "SLE");
  const chosen = options.includes(manual) ? manual : (options[0] ?? "");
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
                  submitted:
                    e.method === "Monime"
                      ? "Awaiting Monime confirmation"
                      : "Payment under review",
                  confirmed: "Enrolment confirmed",
                  rejected:
                    e.method === "Monime"
                      ? "Checkout closed. Try again."
                      : "Reference rejected. Check and resubmit.",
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

          {e.status === "submitted" && e.method === "Monime" && (
            <AdminBtn href="/dashboard/payments">Check payment status</AdminBtn>
          )}
          {c.status !== "archived" &&
            ["pending", "rejected"].includes(e.status) &&
            (e.amount > 0 && !options.length ? (
              <p role="status">
                Payments are unavailable. Please try again later.
              </p>
            ) : (
              (c.instructions || options.length) && (
                <form
                  className="grid gap-3 text-sm"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (chosen === "Monime") {
                      start(async () => {
                        try {
                          const res = await launchCheckout(
                            {
                              kind: "class",
                              target: e.id,
                              price: e.amount,
                              guest: false,
                            },
                            token,
                          );
                          if (res.url) window.location.assign(res.url);
                          else message(res.error ?? "Checkout unavailable.");
                        } catch {
                          message("Check your connection and try again.");
                        }
                      });
                      return;
                    }
                    submit({
                      kind: "payment",
                      id: e.id,
                      ...Object.fromEntries(new FormData(event.currentTarget)),
                    });
                  }}
                >
                  <CheckoutChoices
                    options={options}
                    offline={offline}
                    mode={mode}
                    chosen={chosen}
                    choose={choose}
                    instructions={c.instructions ?? ""}
                  />
                  <TurnstileField
                    action="class"
                    onToken={setToken}
                    resetSignal={busy ? 1 : 0}
                  />
                  <AdminBtn pending={busy} type="submit" className="h-11">
                    {chosen === "Monime"
                      ? "Continue to Monime"
                      : "Submit for review"}
                  </AdminBtn>
                </form>
              )
            ))}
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
