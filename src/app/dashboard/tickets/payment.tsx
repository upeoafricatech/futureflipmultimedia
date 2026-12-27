"use client";
import { paymentNote, type Offline } from "@/lib/offline";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentChoices } from "@/components/billing/PaymentMethod";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { AdminBtn, Field, inputClass } from "@/components/admin/ui";
import { refreshCheckout } from "./refresh";

import { ticketPrice } from "@/lib/tickets";
export function TicketQuantity({
  price,
  available,
}: {
  price: number;
  available: number;
}) {
  const [count, setCount] = useState(1);
  const max = Math.min(20, Math.max(1, available));
  const quantity = Math.min(count, max);
  const stepButton =
    "grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-body disabled:opacity-50";
  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label="Number of tickets"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <span className="font-semibold">Number of tickets</span>
        <div className="inline-flex items-center rounded-full border border-line bg-paper p-1">
          <button
            type="button"
            aria-label="Remove one ticket"
            disabled={quantity <= 1}
            onClick={() => setCount(quantity - 1)}
            className={
              stepButton +
              " bg-surface-2 text-brand-700 enabled:hover:bg-brand-100"
            }
          >
            <Minus size={20} aria-hidden />
          </button>
          <output
            aria-label="Ticket quantity"
            className="w-12 text-center text-lg font-semibold tabular-nums"
          >
            {quantity}
          </output>
          <button
            type="button"
            aria-label="Add one ticket"
            disabled={quantity >= max}
            onClick={() => setCount(quantity + 1)}
            className={
              stepButton + " bg-brand-600 text-paper enabled:hover:bg-brand-700"
            }
          >
            <Plus size={20} aria-hidden />
          </button>
        </div>
        <input type="hidden" name="quantity" value={quantity} />
      </div>
      <p aria-live="polite" className="font-semibold">
        Total · {ticketPrice((Math.round(price * 100) * quantity) / 100)}
      </p>
      {quantity > 1 && (
        <p className="text-sm text-body">
          One pass admits all {quantity} people. Everyone must enter together.
        </p>
      )}
    </div>
  );
}
export function Payment({
  offline = null,
  methods,
  preview,
  sandbox,
  instructions,
}: {
  offline?: Offline;
  methods: string[];
  preview: boolean;
  sandbox: boolean;
  instructions: string;
}) {
  const [selected, choose] = useState("");
  const chosen = methods.includes(selected) ? selected : methods[0];
  if (!methods.length)
    return (
      <>
        <p
          role="status"
          className="rounded-control bg-surface-2 p-4 text-sm text-body"
        >
          Payments are temporarily unavailable. Please try again later.
        </p>
        <AdminBtn type="submit" disabled>
          Continue to payment
        </AdminBtn>
      </>
    );
  return (
    <>
      <PaymentChoices
        methods={methods}
        enabled={methods}
        chosen={chosen}
        choose={choose}
      />
      {!preview &&
        (chosen === "Monime" || chosen === "Orange Web" ? (
          <>
            <p className="text-sm text-body">
              {sandbox
                ? "Sandbox checkout. Test payments produce preview tickets only."
                : chosen === "Orange Web"
                  ? "Complete payment on Orange Money. Your ticket appears after confirmation."
                  : "Choose your wallet on Monime, then approve the payment on your phone. Your ticket will appear here after confirmation."}
            </p>
            <AdminBtn type="submit">
              Continue to {chosen === "Orange Web" ? "Orange Money" : "Monime"}{" "}
              <ArrowRight size={16} />
            </AdminBtn>
          </>
        ) : (
          <>
            <p className="whitespace-pre-wrap wrap-anywhere rounded-md bg-surface-2 p-4 text-sm">
              {paymentNote(offline, chosen, instructions)}
            </p>
            <Field label="Payment reference">
              <input
                className={inputClass}
                name="reference"
                required
                minLength={4}
                maxLength={90}
              />
            </Field>
            <p className="text-sm text-body">
              Your ticket will be ready once staff verify your payment.
            </p>
            <AdminBtn type="submit">Submit payment for review</AdminBtn>
          </>
        ))}
    </>
  );
}
export function Checking({ id }: { id: string }) {
  const router = useRouter();
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    let stop = false,
      tries = 0,
      timer: number;
    async function check() {
      const done = await refreshCheckout(id).catch(() => false);
      if (stop) return;
      if (done) {
        router.refresh();
        return;
      }
      if (++tries < 8) timer = window.setTimeout(check, 5000);
      else setWaiting(false);
    }
    void check();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [id, router]);
  return (
    <p role="status" className="text-sm text-body">
      {waiting
        ? "Checking payment with the provider…"
        : "Payment is still pending. If you already paid, check your tickets again shortly."}
    </p>
  );
}
