"use client";
import { TurnstileField } from "@/components/security/TurnstileField";
import { useState, useTransition } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import {
  feeLabel,
  sessionTime,
  type Enrollment,
  type Lesson,
  type Session,
} from "@/lib/programmes";
import { register } from "./actions";
export function SessionCard({
  session: c,
  modules = [],
  entry: e,
}: {
  session: Session;
  modules?: Lesson[];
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
      <h2 className="text-xl font-semibold">{c.title}</h2>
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
              {e.method} · {e.reference}
            </p>
          )}
          {c.status === "archived" ? (
            <p>Session archived</p>
          ) : c.session_url ? (
            <a
              href={c.session_url}
              className="inline-flex min-h-11 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white"
              target="_blank"
              rel="noopener noreferrer"
            >
              {c.format === "live" ? "Enter live room" : "Watch on YouTube"}
            </a>
          ) : (
            e.status === "confirmed" && (
              <p>Refresh at the scheduled start to join the live room.</p>
            )
          )}
          {c.session_url && modules.length > 0 && (
            <ol className="divide-y divide-line" aria-label="Class modules">
              {modules.map((m, i) => (
                <li key={i}>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={"https://www.youtube.com/watch?v=" + m.videoId}
                    className="flex min-h-11 items-center gap-3 py-2 text-sm font-medium text-brand-600 hover:underline"
                  >
                    <span className="text-xs text-muted">Module {i + 1}</span>
                    {m.title}
                  </a>
                </li>
              ))}
            </ol>
          )}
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
              <label>
                Payment method
                <select className={inputClass} name="method">
                  <option>Orange Money</option>
                  <option>Afrimoney</option>
                  <option>Cash</option>
                </select>
              </label>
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
