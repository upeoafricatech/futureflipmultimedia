"use client";
import { PaymentChoices } from "./PaymentMethod";
import { paymentNote, type Offline } from "@/lib/offline";
import { inputClass } from "@/components/admin/ui";
import type { Mode } from "@/lib/monime";
export function CheckoutChoices({
  options,
  offline,
  mode,
  chosen,
  choose,
  instructions,
}: {
  options: string[];
  offline: Offline;
  mode: Mode | null;
  chosen: string;
  choose: (v: string) => void;
  instructions: string;
}) {
  return (
    <>
      <PaymentChoices methods={options} chosen={chosen} choose={choose} />
      {chosen === "Monime" || chosen === "Orange Web" ? (
        <p className="text-sm text-body">
          {mode === "sandbox"
            ? "Sandbox checkout. Test payments only."
            : chosen === "Orange Web"
              ? "Complete payment on Orange Money. We’ll confirm it automatically."
              : "Choose your payment method on Monime and follow the prompts. We’ll confirm your payment automatically."}
        </p>
      ) : (
        <>
          <p className="whitespace-pre-wrap rounded-control bg-surface-2 p-4 wrap-anywhere">
            {paymentNote(offline, chosen, instructions)}
          </p>
          <label className="grid gap-1">
            Transaction or receipt reference
            <input
              name="reference"
              required
              minLength={3}
              maxLength={100}
              className={inputClass}
            />
          </label>
          <p>Staff will verify your payment reference.</p>
        </>
      )}
    </>
  );
}
