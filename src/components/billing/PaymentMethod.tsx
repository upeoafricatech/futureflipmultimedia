import Image from "next/image";
import { Banknote } from "lucide-react";

export function PaymentMethod({
  method,
  label = method === "Orange Web" ? "Orange Money" : method,
}: {
  method: string;
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 align-middle">
      <span
        aria-hidden
        className="inline-grid h-7 w-8 shrink-0 place-items-center"
      >
        {method === "Orange Money" || method === "Orange Web" ? (
          <span className="block h-4 w-8 overflow-hidden">
            <Image
              src="/icons/brands/orange-money.svg"
              alt=""
              unoptimized
              width={60}
              height={16}
              className="h-4 w-auto max-w-none"
            />
          </span>
        ) : method === "Afrimoney" ? (
          <span className="rounded-md bg-brand-600 p-1">
            <span className="block h-[18px] w-[13px] overflow-hidden">
              <Image
                src="/icons/brands/afrimoney.png"
                alt=""
                unoptimized
                width={76}
                height={18}
                className="h-[18px] w-auto max-w-none"
              />
            </span>
          </span>
        ) : method === "Monime" ? (
          <Image
            src="/icons/brands/monime.png"
            alt=""
            unoptimized
            width={24}
            height={24}
          />
        ) : method === "Cash" ? (
          <Banknote size={20} />
        ) : null}
      </span>
      {label}
    </span>
  );
}

export function PaymentChoices({
  methods,
  enabled = methods,
  chosen,
  choose,
}: {
  methods: readonly string[];
  enabled?: readonly string[];
  chosen?: string;
  choose?: (value: string) => void;
}) {
  if (
    methods.length === 1 &&
    methods[0] === "Monime" &&
    enabled.includes("Monime")
  )
    return (
      <div className="grid gap-1 rounded-control border border-line bg-surface-2 p-4 text-sm">
        <input type="hidden" name="method" value="Monime" />
        <strong>
          <PaymentMethod method="Monime" label="Pay with Monime" />
        </strong>
        <p>
          Choose from the available payment methods on Monime’s secure checkout
          page.
        </p>
      </div>
    );
  return (
    <fieldset className="space-y-2">
      <legend className="pb-3 font-semibold">Choose a payment method</legend>
      {methods.map((method) => (
        <label
          key={method}
          className="flex cursor-pointer items-center has-disabled:cursor-not-allowed has-disabled:bg-surface-2 has-disabled:text-body gap-3 rounded-md border border-line p-3 text-sm font-semibold has-checked:border-brand-700 has-checked:bg-surface-2 has-checked:text-brand-700 sm:p-4"
        >
          <PaymentMethod
            method={method}
            label={
              method === "Monime"
                ? "Mobile money via Monime"
                : method === "Orange Web"
                  ? "Orange Money · Online"
                  : method + " · Offline"
            }
          />
          {!enabled.includes(method) && (
            <span className="ml-auto text-xs font-medium">Unavailable</span>
          )}
          <input
            disabled={!enabled.includes(method)}
            required
            type="radio"
            name="method"
            value={method}
            checked={chosen === undefined ? undefined : chosen === method}
            onChange={choose ? () => choose(method) : undefined}
            className="ml-auto size-5 shrink-0 accent-brand-700 disabled:ml-0"
          />
        </label>
      ))}
    </fieldset>
  );
}
