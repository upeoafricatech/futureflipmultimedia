"use client";
import { paymentNote, type Offline } from "@/lib/offline";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentChoices } from "@/components/billing/PaymentMethod";
import { ArrowRight } from "lucide-react";
import { AdminBtn, Field, inputClass } from "@/components/admin/ui";
import { refreshCheckout } from "./refresh";

export function Payment({
  offline = null,
  methods,
  selectedMethods = methods,
  preview,
  sandbox,
  instructions,
}: {
  offline?: Offline;
  methods: string[];
  selectedMethods?: string[];
  preview: boolean;
  sandbox: boolean;
  instructions: string;
}) {
  const visible =
    offline === null
      ? selectedMethods
      : [
          ...new Set([
            ...selectedMethods.filter((m) => m === "Monime"),
            ...methods,
          ]),
        ];
  const [selected, choose] = useState("");
  const chosen = methods.includes(selected) ? selected : methods[0];
  if (!methods.length)
    return (
      <>
        {visible.length > 0 && (
          <PaymentChoices methods={visible} enabled={methods} />
        )}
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
        methods={visible}
        enabled={methods}
        chosen={chosen}
        choose={choose}
      />
      {!preview &&
        (chosen === "Monime" ? (
          <>
            <p className="text-sm text-body">
              {sandbox
                ? "Sandbox checkout. Test payments produce preview tickets only."
                : "Complete payment on Monime. Your ticket appears here once payment is confirmed."}
            </p>
            <AdminBtn type="submit">
              Continue to Monime <ArrowRight size={16} />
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
        ? "Checking payment with Monime…"
        : "Payment is still pending. If you already paid, check your tickets again shortly."}
    </p>
  );
}
