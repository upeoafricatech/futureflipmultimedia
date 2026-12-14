"use client";
import { PaymentChoices } from "./PaymentMethod";
import { methods } from "@/lib/voting";
import { inputClass } from "@/components/admin/ui";
import type { Mode } from "@/lib/monime";
export function CheckoutChoices({
  mode,
  chosen,
  choose,
  instructions,
}: {
  mode: Mode | null;
  chosen: string;
  choose: (v: string) => void;
  instructions: string;
}) {
  return (
    <>
      <PaymentChoices
        methods={mode ? ["Monime", ...methods] : methods}
        chosen={chosen}
        choose={choose}
      />
      {chosen === "Monime" ? (
        <p className="rounded-control bg-surface-2 p-4">
          {mode === "sandbox"
            ? "Sandbox checkout. Test payments only."
            : "You’ll complete payment on Monime. We’ll confirm your order automatically."}
        </p>
      ) : (
        <>
          <p className="whitespace-pre-wrap rounded-control bg-surface-2 p-4 wrap-anywhere">
            {instructions}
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
