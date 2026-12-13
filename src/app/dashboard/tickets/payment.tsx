"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Smartphone, Banknote, ArrowRight } from "lucide-react";
import { AdminBtn, Field, inputClass } from "@/components/admin/ui";
import { refreshCheckout } from "./refresh";

export function Payment({
  methods,
  preview,
  sandbox,
  instructions,
}: {
  methods: string[];
  preview: boolean;
  sandbox: boolean;
  instructions: string;
}) {
  const [chosen, choose] = useState(
    methods.includes("Monime") ? "Monime" : methods[0],
  );
  if (!methods.length)
    return <p>Online booking is unavailable. Please contact FutureFlip.</p>;
  return (
    <>
      <fieldset className="space-y-2">
        <legend className="pb-3 font-semibold">Choose a payment method</legend>
        {methods.map((method) => {
          const Icon = method === "Cash" ? Banknote : Smartphone;
          return (
            <label
              key={method}
              className="flex cursor-pointer items-center gap-3 rounded-md border border-line p-4 text-sm font-semibold has-checked:border-brand-700 has-checked:bg-surface-2 has-checked:text-brand-700"
            >
              <Icon size={20} aria-hidden />
              {method === "Monime" ? "Mobile money via Monime" : method}
              <input
                required
                type="radio"
                name="method"
                value={method}
                checked={chosen === method}
                onChange={() => choose(method)}
                className="ml-auto size-5 accent-brand-700"
              />
            </label>
          );
        })}
      </fieldset>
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
            <p className="whitespace-pre-wrap rounded-md bg-surface-2 p-4 text-sm">
              {instructions}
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
