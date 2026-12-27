"use client";
import { paymentNote, type Offline } from "@/lib/offline";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentChoices } from "@/components/billing/PaymentMethod";
import { ArrowRight } from "lucide-react";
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
  return (
    <div className="space-y-2">
      <label className="grid gap-2 font-semibold">
        Number of tickets
        <select
          name="quantity"
          className={inputClass}
          value={quantity}
          onChange={(e) => setCount(Number(e.target.value))}
        >
          {Array.from({ length: max }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
      </label>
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
