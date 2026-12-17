"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Download, Mail, ScanLine, X } from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import {
  admission,
  lookup,
  reference,
  rosterCsv,
  reasons,
  type Attendee,
} from "@/lib/admission";
import { ticketOrigin } from "@/lib/tickets";
import { operate } from "@/app/console/(console)/events/passes";
import { TicketCamera } from "./TicketCamera";
import { formatEventWhen } from "@/components/events/utils";

function badge(status: string) {
  const color =
    status === "Ready"
      ? "bg-brand-50 text-brand-700"
      : status === "Checked in"
        ? "bg-emerald-50 text-emerald-800"
        : status === "Review" || status === "Pending"
          ? "bg-amber-50 text-amber-800"
          : "bg-surface-3 text-muted";
  return (
    <span
      className={
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold " + color
      }
    >
      {status}
    </span>
  );
}
function key(r: Attendee) {
  return r.source + r.id;
}
const pageSize = 20;
export function AttendeesTable({
  eventId,
  eventTitle,
  slug,
  capacity,
  stock,
  rows,
  closed,
  initial,
  owner,
  edit,
  finance,
}: {
  eventId: string;
  eventTitle: string;
  slug: string;
  capacity: number | null;
  stock: { name: string; left: number | null; limit: number | null }[];
  rows: Attendee[];
  closed: boolean;
  initial?: string;
  owner: boolean;
  edit: boolean;
  finance: boolean;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, search] = useState(""),
    [status, filter] = useState(""),
    [tier, category] = useState(""),
    [page, setPage] = useState(0);
  const [selection, select] = useState(initial ? "pass" + initial : ""),
    [camera, scan] = useState(false),
    [message, notify] = useState("");
  const [pending, start] = useTransition();
  const r = rows.find((row) => key(row) === selection);
  const state = r ? admission(r, closed) : "";
  const [voiding, setVoid] = useState(false);
  useEffect(() => {
    if (selection || camera) dialog.current?.showModal();
  }, [selection, camera]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden && !camera && !pending) router.refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [router, camera, pending]);
  const find = useCallback(
    (value: string) => {
      const row = lookup(rows, value, ticketOrigin(location));
      scan(false);
      select(row ? key(row) : "missing");
      notify(
        row
          ? ""
          : "No unique ticket found for this event. Check the reference or event.",
      );
      setVoid(false);
    },
    [rows],
  );
  const visible = rows.filter(
    (r) =>
      (!status || admission(r, closed) === status) &&
      (!tier || r.tier === tier) &&
      [r.name, r.email, r.phone, r.company, reference(r)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const last = Math.max(0, Math.ceil(visible.length / pageSize) - 1),
    current = Math.min(page, last);
  const issued = rows.filter(
    (r) => !r.demo && r.issued && !r.voided && r.state !== "rejected",
  );
  const count = (items: Attendee[]) =>
    items.reduce((n, r) => n + r.quantity, 0);
  function download() {
    const url = URL.createObjectURL(
      new Blob(["\ufeff", rosterCsv(visible, closed)], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = slug + "-attendees.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function act(
    action: "void" | "send" | "checkin",
    reason?: FormDataEntryValue | null,
  ) {
    if (!r || pending) return;
    notify("");
    start(async () => {
      try {
        notify(
          await operate({
            event: eventId,
            id: r.id,
            source: r.source,
            action,
            reason,
          }),
        );
        setVoid(false);
        router.refresh();
      } catch {
        notify(
          "Connection lost. Refresh and check the ticket before retrying.",
        );
      }
    });
  }
  function openScanner() {
    notify("");
    select("");
    scan(true);
    setVoid(false);
  }
  return (
    <div className="min-w-0 space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Issued", count(issued)],
          ["Checked in", count(issued.filter((r) => r.checked))],
          ["Paid tickets", count(issued.filter((r) => r.amount > 0))],
          ["Event capacity", capacity ?? "Unspecified"],
        ].map(([label, n]) => (
          <div
            key={label}
            className="rounded-xl border border-line bg-white p-4"
          >
            <p className="text-sm text-muted">{label}</p>
            <strong className="text-lg">{n}</strong>
          </div>
        ))}
      </div>
      {closed ? (
        <p className="rounded-lg bg-surface-3 p-3">
          Check-in is closed for this event.
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {stock.map((t) => (
            <span
              key={t.name}
              className="rounded-md bg-brand-50 px-3 py-2 text-sm text-brand-700"
            >
              {t.name} ·{" "}
              {t.limit === null
                ? "Unlimited"
                : t.left + " of " + t.limit + " left"}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-lg font-semibold">
          Attendees · {visible.length}
        </h2>
        <AdminBtn
          variant="ghost"
          icon={<Download />}
          disabled={!visible.length}
          onClick={download}
        >
          Export CSV
        </AdminBtn>
        {edit && (
          <AdminBtn
            className="min-h-11"
            icon={<ScanLine />}
            onClick={openScanner}
          >
            Scan ticket
          </AdminBtn>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          aria-label="Search attendees"
          placeholder="Name, email or reference"
          className={inputClass + " min-w-0 sm:col-span-2"}
          value={query}
          onChange={(e) => {
            search(e.target.value);
            setPage(0);
          }}
        />
        <select
          aria-label="Ticket category"
          className={inputClass + " min-w-0"}
          value={tier}
          onChange={(e) => {
            category(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All categories</option>
          {[...new Set(rows.map((r) => r.tier))].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Entry status"
          className={inputClass + " min-w-0"}
          value={status}
          onChange={(e) => {
            filter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All statuses</option>
          {[...new Set([...rows.map((r) => admission(r, closed)), status])]
            .filter(Boolean)
            .map((s) => (
              <option key={s}>{s}</option>
            ))}
        </select>
      </div>
      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
        <div className="hidden grid-cols-4 gap-4 bg-surface-2 p-4 text-xs font-semibold uppercase tracking-wide text-muted lg:grid">
          <span>Attendee</span>
          <span>Ticket</span>
          <span>Reference</span>
          <span>Entry status</span>
        </div>
        {visible
          .slice(current * pageSize, (current + 1) * pageSize)
          .map((r) => (
            <button
              type="button"
              key={key(r)}
              className="grid w-full cursor-pointer grid-cols-2 items-center gap-3 p-4 text-left text-sm wrap-anywhere hover:bg-surface-2 lg:grid-cols-4"
              onClick={() => {
                select(key(r));
                notify("");
              }}
            >
              <span>
                <strong className="block">{r.name || r.buyer}</strong>
                {r.email}
              </span>
              <span>
                {r.quantity} × {r.tier}
                <span className="block text-muted">{r.buyer}</span>
              </span>
              <span className="font-mono text-xs">{reference(r)}</span>
              <span>{badge(admission(r, closed))}</span>
            </button>
          ))}
        {!visible.length && (
          <p className="p-8 text-center text-muted">
            {rows.length ? "No matching attendees." : "No tickets booked yet."}
          </p>
        )}
      </div>
      {last > 0 && (
        <div className="flex items-center justify-between">
          <AdminBtn
            disabled={!current}
            variant="ghost"
            onClick={() => setPage(current - 1)}
          >
            Previous
          </AdminBtn>
          {current + 1} / {last + 1}
          <AdminBtn
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            Next
          </AdminBtn>
        </div>
      )}
      <dialog
        ref={dialog}
        aria-label="Ticket verification"
        onCancel={(e) => {
          if (pending) e.preventDefault();
        }}
        onClose={() => {
          scan(false);
          select("");
          setVoid(false);
          notify("");
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md space-y-5 overflow-y-auto bg-white p-5 text-ink-900 wrap-anywhere backdrop:bg-ink-900/50"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">
            {camera ? "Scan ticket" : "Ticket details"}
          </h2>
          <button
            disabled={pending}
            aria-label="Close details"
            className="cursor-pointer p-3"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p className="text-sm text-muted">{eventTitle}</p>
        {camera && <TicketCamera onCode={find} />}
        {!r && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              find(String(new FormData(e.currentTarget).get("code")));
            }}
            className="space-y-3"
          >
            <label className="block font-medium">
              Ticket reference
              <input
                className={inputClass + " mt-2"}
                name="code"
                required
                placeholder="FF-XXXX-XXXX-XXXX"
              />
            </label>
            <AdminBtn type="submit">Find ticket</AdminBtn>
          </form>
        )}
        {r && (
          <>
            {badge(state)}
            <div className="rounded-xl bg-surface-2 p-4">
              <h3 className="text-lg font-semibold">{r.name || r.buyer}</h3>
              <p>{r.email}</p>
              <p>
                {r.phone} {r.company}
              </p>
              <p className="mt-4 font-semibold">
                {r.quantity} × {r.tier} · {r.buyer}
              </p>
              <p>{reference(r)}</p>
              <p className="mt-2 text-sm">
                {r.currency} {r.amount.toFixed(2)} {r.method} · {r.state}
              </p>
              <p className="text-sm">Booked {formatEventWhen(r.created)}</p>
            </div>
            {r.checked && (
              <p>
                Checked in {formatEventWhen(r.checked)}{" "}
                {r.operator && "by " + r.operator}
              </p>
            )}
            {r.voided && (
              <p>
                Voided {formatEventWhen(r.voided)} by {r.invalidator} ·{" "}
                {r.reason}
              </p>
            )}
            {state === "Review" && finance && (
              <AdminBtn href={"/console/payments?source=" + r.id}>
                Review payment
              </AdminBtn>
            )}
            {state !== "Ready" && message !== "Check-in confirmed." && (
              <p className="font-semibold">Do not admit · {state}</p>
            )}
            {state === "Ready" &&
              edit &&
              (voiding ? (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    act("void", new FormData(e.currentTarget).get("reason"));
                  }}
                >
                  <p>
                    Void this ticket permanently? This blocks entry and keeps
                    the seat reserved. Refunds are handled separately in
                    Payments.
                  </p>
                  <select
                    className={inputClass}
                    aria-label="Reason"
                    name="reason"
                    required
                    defaultValue=""
                  >
                    <option value="">Select a reason</option>
                    {reasons.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  <AdminBtn type="submit" pending={pending} variant="danger">
                    Confirm void
                  </AdminBtn>{" "}
                  <AdminBtn
                    disabled={pending}
                    variant="ghost"
                    onClick={() => setVoid(false)}
                  >
                    Cancel
                  </AdminBtn>
                </form>
              ) : (
                <div className="grid gap-3">
                  <AdminBtn
                    className="min-h-12"
                    icon={<CheckCheck />}
                    pending={pending}
                    onClick={() => act("checkin")}
                  >
                    Confirm check-in · {r.quantity}
                  </AdminBtn>
                  {r.source === "pass" && (
                    <AdminBtn
                      variant="ghost"
                      icon={<Mail />}
                      disabled={pending}
                      onClick={() => act("send")}
                    >
                      Resend ticket link
                    </AdminBtn>
                  )}
                  {owner && (
                    <AdminBtn
                      variant="danger"
                      disabled={pending}
                      onClick={() => setVoid(true)}
                    >
                      Void ticket
                    </AdminBtn>
                  )}
                </div>
              ))}
          </>
        )}
        <p
          role="status"
          className={
            message === "Check-in confirmed."
              ? "rounded-lg bg-emerald-50 p-4 font-bold text-emerald-800"
              : "font-semibold text-brand-700"
          }
        >
          {message}
        </p>
        {!camera && edit && (
          <AdminBtn
            variant="ghost"
            disabled={pending}
            icon={<ScanLine />}
            onClick={openScanner}
          >
            Scan another ticket
          </AdminBtn>
        )}
      </dialog>
    </div>
  );
}
