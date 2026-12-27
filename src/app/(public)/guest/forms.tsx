"use client";
import type { Offline } from "@/lib/offline";
import { useActionState, useState } from "react";
import { FormChallenge } from "@/components/security/TurnstileField";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { Payment, TicketQuantity } from "@/app/dashboard/tickets/payment";
import { access, book, resendTicket, startBrowser } from "./actions";

export function Access({
  checkout = false,
  quick = false,
}: {
  checkout?: boolean;
  quick?: boolean;
}) {
  const [error, start, busy] = useActionState(startBrowser, "");
  const [reset, set] = useState(0);
  const [emailOpen, showEmail] = useState(!quick);
  return (
    <>
      {quick && (
        <form action={start} className="space-y-3">
          <p className="font-semibold">No account or email needed</p>
          <p className="text-sm text-body">
            Find your tickets and votes in Guest orders on this browser for up
            to a year. Download tickets before clearing site data or switching
            phones.
          </p>
          <FormChallenge action="guest" />
          {error && <p role="alert">{error}</p>}
          <AdminBtn pending={busy} type="submit">
            Continue without email
          </AdminBtn>
        </form>
      )}
      <details
        open={emailOpen}
        onToggle={(event) => showEmail(event.currentTarget.open)}
      >
        <summary className="cursor-pointer py-3 font-semibold text-brand-700">
          Use email for access on other devices
        </summary>
        {emailOpen && (
          <Challenge
            checkout={checkout}
            key={reset}
            reset={() => set(reset + 1)}
          />
        )}
      </details>
    </>
  );
}
function Challenge({
  reset,
  checkout,
}: {
  reset: () => void;
  checkout: boolean;
}) {
  const [state, action, busy] = useActionState(access, { id: "", error: "" });
  return (
    <form className="space-y-4" action={action}>
      {state.id ? (
        <>
          <input type="hidden" name="id" value={state.id} />
          <label className="grid gap-2 font-semibold">
            Check your email
            <input
              className={inputClass}
              name="code"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{8}"
              placeholder="8-digit code"
              required
            />
          </label>
          <p className="text-sm">
            Your code expires in 10 minutes.{" "}
            {checkout
              ? "Your ticket selection will be saved while you verify."
              : "Guest access lasts one hour."}
          </p>
        </>
      ) : (
        <>
          <p>
            {checkout
              ? "Verify your email to continue to ticket details. We’ll send your order confirmation to this address."
              : "Verify your email to continue without an account. Use the same address each time to find your tickets and votes."}
          </p>
          <label className="grid gap-2 font-semibold">
            Email address
            <input
              className={inputClass}
              type="email"
              name="email"
              required
              autoComplete="email"
            />
          </label>
          <FormChallenge action="guest" />
        </>
      )}
      {state.error && <p role="alert">{state.error}</p>}
      <AdminBtn pending={busy} type="submit">
        {state.id ? "Verify code" : "Email me a code"}
      </AdminBtn>
      {state.id && (
        <button
          type="button"
          className="block text-sm underline"
          onClick={reset}
        >
          Change email or request a new code
        </button>
      )}
    </form>
  );
}

export function Booking({
  event,
  available,
  tier,
  price,
  methods,
  offline,
  instructions,
  sandbox,
  demo,
}: {
  available: number;
  event: string;
  tier: string;
  price: number;
  methods: string[];
  offline: Offline;
  instructions: string;
  sandbox: boolean;
  demo: boolean;
}) {
  const [error, action, busy] = useActionState(book, "");
  const [review, set] = useState<{ holder: string; method: string } | null>(
    null,
  );
  const blocked = price > 0 && !methods.length;
  return (
    <form
      action={action}
      className="space-y-4"
      onSubmit={(e) => {
        if (blocked) {
          e.preventDefault();
          return;
        }
        if (demo && !review) {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          set({
            holder: String(f.get("holder")),
            method: String(f.get("method") ?? "Free"),
          });
        }
      }}
    >
      <input type="hidden" name="event" value={event} />
      <input type="hidden" name="tier" value={tier} />
      <input type="hidden" name="price" value={price} />
      <input type="hidden" name="demo" value={String(demo)} />
      <fieldset hidden={!!review} className="space-y-4" disabled={busy}>
        <label className="grid gap-2">
          Ticket holder
          <input
            className={inputClass}
            name="holder"
            placeholder="Enter name"
            required
            autoComplete="name"
            maxLength={80}
          />
        </label>
        {!demo && <TicketQuantity price={price} available={available} />}
        {price > 0 && (
          <Payment
            offline={offline}
            methods={methods}
            instructions={instructions}
            sandbox={sandbox}
            preview={demo}
          />
        )}
      </fieldset>
      {review && (
        <div>
          <h3 className="font-semibold">Review your ticket</h3>
          <p>
            {review.holder} · {review.method}
          </p>
          <button className="underline" type="button" onClick={() => set(null)}>
            Edit details
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {!blocked && (demo || !price) && (
        <AdminBtn type="submit" pending={busy}>
          {demo
            ? review
              ? "Simulate payment"
              : "Review ticket"
            : "Get free pass"}
        </AdminBtn>
      )}
    </form>
  );
}

export function SendTicket({ id }: { id: string }) {
  const [message, action, busy] = useActionState(resendTicket, "");
  return (
    <form action={action} className="mt-4 text-sm">
      <input type="hidden" name="id" value={id} />
      <button
        className="min-h-11 font-semibold text-brand-700 underline"
        disabled={busy}
      >
        {busy ? "Sending…" : "Email me the ticket link again"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
