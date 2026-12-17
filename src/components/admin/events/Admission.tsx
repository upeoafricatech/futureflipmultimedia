"use client";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { Plus, Trash2 } from "lucide-react";
import { AdminBtn, Field, Panel, inputClass } from "@/components/admin/ui";
import { toFreetownInput, fromFreetownInput } from "./time";
import type { Tier } from "@/lib/tickets";
import { paymentMethods } from "@/lib/tickets";
export function Admission({
  globalMethods,
  items,
  onChange,
  note,
  methods,
  setMethods,
  setNote,
  demo,
}: {
  globalMethods: string[] | null;
  items: Tier[];
  onChange: (items: Tier[]) => void;
  methods: string[];
  setMethods: (m: string[]) => void;
  note: string;
  setNote: (s: string) => void;
  demo: boolean;
}) {
  function add(name: string) {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        name,
        description: "",
        price: 0,
        limit: 1,
        opens: null,
        closes: null,
      },
    ]);
  }
  return (
    <Panel
      title="Admission"
      meta="Set the price to zero for free entry. Times are in Freetown (GMT)."
    >
      <div className="space-y-5">
        {demo && (
          <p className="font-semibold text-brand-700">
            Demo only · No money collected
          </p>
        )}
        {!items.length && (
          <p className="text-sm">
            No ticket required. Add a ticket to enable booking.
          </p>
        )}
        {items.map((t, i) => {
          const change = (patch: Partial<Tier>) =>
            onChange(
              items.map((x) => (x.id === t.id ? { ...x, ...patch } : x)),
            );
          return (
            <fieldset
              key={t.id}
              className="grid min-w-0 gap-4 rounded-lg border border-line p-4 sm:grid-cols-2"
            >
              <legend className="px-2 text-sm font-semibold">
                Ticket {i + 1}
              </legend>
              <div className="flex items-end gap-3 sm:col-span-2">
                <div className="grow">
                  <Field label="Ticket name">
                    <input
                      className={inputClass}
                      value={t.name}
                      onChange={(e) => change({ name: e.target.value })}
                    />
                  </Field>
                </div>
                <button
                  aria-label={"Remove " + t.name}
                  type="button"
                  className="p-3 text-red-700"
                  onClick={() => onChange(items.filter((x) => x.id !== t.id))}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <Field label="Price (SLE)">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputClass}
                  value={Number.isFinite(t.price) ? t.price : ""}
                  onChange={(e) => change({ price: e.target.valueAsNumber })}
                />
              </Field>
              <Field label="Available tickets">
                <input
                  type="number"
                  min={1}
                  className={inputClass}
                  value={t.limit || ""}
                  onChange={(e) => change({ limit: e.target.valueAsNumber })}
                />
              </Field>
              <Field label="Sales open (optional)">
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={toFreetownInput(t.opens)}
                  onChange={(e) =>
                    change({ opens: fromFreetownInput(e.target.value) })
                  }
                />
              </Field>
              <Field label="Sales close (optional)">
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={toFreetownInput(t.closes)}
                  onChange={(e) =>
                    change({ closes: fromFreetownInput(e.target.value) })
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="What’s included">
                  <input
                    maxLength={180}
                    className={inputClass}
                    value={t.description}
                    onChange={(e) => change({ description: e.target.value })}
                  />
                </Field>
              </div>
            </fieldset>
          );
        })}
        <div className="flex flex-wrap gap-2">
          {["Free", "Early bird", "Standard", "VIP", "Custom"]
            .filter((n) => !items.some((t) => t.name === n))
            .map((n) => (
              <AdminBtn
                key={n}
                variant="ghost"
                icon={<Plus />}
                onClick={() => add(n === "Custom" ? "" : n)}
              >
                {n}
              </AdminBtn>
            ))}
        </div>
        {items.some((t) => t.price > 0) && !demo && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                Accepted payment methods
              </legend>
              <div className="flex flex-wrap gap-4">
                {paymentMethods
                  .filter((m) => globalMethods === null || m === "Monime")
                  .map((m) => (
                    <label key={m} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={methods.includes(m)}
                        onChange={(e) =>
                          setMethods(
                            e.target.checked
                              ? [...methods, m]
                              : methods.filter((v) => v !== m),
                          )
                        }
                      />
                      <PaymentMethod method={m} />
                    </label>
                  ))}
              </div>
            </fieldset>
            {globalMethods !== null ? (
              <p className="text-xs text-body">
                Offline methods from Billing:{" "}
                {globalMethods.join(", ") || "None enabled"}
              </p>
            ) : (
              methods.includes("Monime") && (
                <p className="text-xs text-body">
                  Monime handles payment selection and confirmation. Other
                  methods are read-only while Monime is selected. Configure
                  checkout in Billing.
                </p>
              )
            )}
            {globalMethods === null && methods.some((m) => m !== "Monime") && (
              <Field label="Manual payment instructions and reference">
                <textarea
                  className={inputClass}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={600}
                />
              </Field>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
