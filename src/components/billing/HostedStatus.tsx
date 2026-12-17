"use client";
import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock3, CircleAlert, RefreshCw } from "lucide-react";
import { Celebration } from "@/app/dashboard/classes/celebration";
import type { Attempt } from "@/lib/ticket-gateway";
import { amount } from "@/lib/customer-payments";
import { ticketReference } from "@/lib/tickets";
import { AdminBtn } from "@/components/admin/ui";
import { checkHosted } from "./hosted-actions";
export function HostedStatus({
  row: r,
  bound,
}: {
  bound: boolean;
  row: Omit<Attempt, "session_id">;
}) {
  const [message, set] = useState(""),
    [busy, start] = useTransition();
  const provider = r.provider === "Orange Web" ? "Orange Money" : "Monime";
  const router = useRouter();
  const paid = r.state === "completed",
    waiting = r.state === "pending",
    exception = r.state === "exception";
  const title = {
    completed: "Payment confirmed",
    pending: bound ? "Awaiting confirmation" : "Payment not started",
    expired: "Checkout expired",
    cancelled: "Payment cancelled",
    exception: "Payment needs attention",
  }[r.state];
  const destination = r.guest
    ? r.kind === "ticket"
      ? "/guest?order=" + ticketReference(r.source_id)
      : "/guest?round=" + r.destination
    : r.kind === "class"
      ? "/dashboard/classes?session=" + r.destination
      : r.kind === "ticket"
        ? "/dashboard/tickets?ticket=" + r.source_id
        : "/dashboard/votes?round=" + r.destination;
  const label = {
    ticket: "View ticket",
    vote: "View vote",
    class: "Start learning",
  }[r.kind];
  function check(resume: boolean, cancel = false) {
    start(async () => {
      try {
        const result = await checkHosted({
          id: r.id,
          guest: r.guest,
          resume,
          cancel,
        });
        if (result.url?.endsWith("&delayed=1")) {
          set(
            provider +
              " could not open. Try again with this order or contact support.",
          );
          return;
        }
        if (result.url) {
          window.location.assign(result.url);
          return;
        }
        if (result.updated) router.refresh();
        set(result.error ?? "");
      } catch {
        set("Unable to connect. Please check again.");
      }
    });
  }
  useEffect(() => {
    if (!waiting) return;
    // Refresh the local order as the webhook arrives, without repeatedly calling Monime.
    const timers = [3000, 9000, 20000].map((ms) =>
      window.setTimeout(() => router.refresh(), ms),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [waiting, router]);
  return (
    <section className="space-y-4 rounded-media border border-line bg-paper p-5 text-night wrap-anywhere sm:p-6">
      <div className="flex items-center gap-3">
        {paid ? (
          <Celebration />
        ) : waiting ? (
          <Clock3 className="size-9 shrink-0 text-brand-700 motion-safe:animate-pulse" />
        ) : (
          <CircleAlert className="size-9 shrink-0 text-brand-700" />
        )}
        <div>
          <p className="text-xs font-semibold text-brand-700">
            {r.mode === "sandbox"
              ? provider + " sandbox · No charge"
              : provider}
          </p>
          <h2 role="status" className="text-xl font-semibold">
            {title}
          </h2>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 rounded-control bg-surface-2 p-3 text-sm">
        <span>{r.title}</span>
        <strong>{amount(r.minor, "SLE")}</strong>
      </div>
      {waiting ? (
        <>
          <p>
            {bound
              ? "If you already paid, check the status before trying again. You can safely close this page."
              : "Open " + provider + " to finish this order."}
          </p>
          <div className="flex flex-wrap gap-2">
            {bound ? (
              <AdminBtn pending={busy} onClick={() => check(false)}>
                <RefreshCw size={16} /> Check status
              </AdminBtn>
            ) : (
              <AdminBtn
                disabled={busy}
                variant="ghost"
                onClick={() => check(false, true)}
              >
                Cancel checkout
              </AdminBtn>
            )}
            <AdminBtn
              disabled={busy}
              variant={bound ? "ghost" : "primary"}
              onClick={() => check(true)}
            >
              {bound ? "Resume on " + provider : "Continue to " + provider}
            </AdminBtn>
          </div>
        </>
      ) : exception ? (
        <p>
          Payment received, but the order needs review. Please contact
          FutureFlip support. Do not pay again.
        </p>
      ) : (
        <AdminBtn href={destination}>
          {paid ? label : "Return to order"}
        </AdminBtn>
      )}
      {message && (
        <p role="status" className="text-sm text-body">
          {message}
        </p>
      )}
    </section>
  );
}
