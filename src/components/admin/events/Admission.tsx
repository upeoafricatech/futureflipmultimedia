"use client";
import { Plus, Trash2 } from "lucide-react";
import { AdminBtn, Field, Panel, inputClass } from "@/components/admin/ui";
import { toFreetownInput, fromFreetownInput } from "./time";
import type { Tier } from "@/lib/tickets";
export function Admission({
  globalMethods,
  items,
  onChange,
  demo,
}: {
  globalMethods: string[];
  items: Tier[];
  onChange: (items: Tier[]) => void;
  demo: boolean;
}) {
  function add(name: string) {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        name,
        description: "",
        price: name === "Free" ? 0 : Number.NaN,
        limit: name === "Free" ? null : Number.NaN,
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
              <Field label="Price (SLE) *">
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  className={inputClass}
                  value={Number.isFinite(t.price) ? t.price : ""}
                  onChange={(e) =>
                    change({
                      price: e.target.valueAsNumber,
                      limit:
                        e.target.valueAsNumber !== 0 && t.limit === null
                          ? Number.NaN
                          : t.limit,
                    })
                  }
                />
              </Field>
              <div className="space-y-2">
                {t.price === 0 && (
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={t.limit === null}
                      onChange={(e) =>
                        change({ limit: e.target.checked ? null : Number.NaN })
                      }
                    />
                    Unlimited free tickets
                  </label>
                )}
                {t.limit !== null && (
                  <Field
                    label={
                      t.price === 0
                        ? "Free ticket quantity *"
                        : "Expected sales (ticket limit) *"
                    }
                  >
                    <input
                      required
                      type="number"
                      min={1}
                      step={1}
                      max={1000000}
                      placeholder="Enter quantity"
                      className={inputClass}
                      value={Number.isFinite(t.limit) ? t.limit : ""}
                      onChange={(e) =>
                        change({ limit: e.target.valueAsNumber })
                      }
                    />
                  </Field>
                )}
                {t.limit === 1 && (
                  <p className="text-xs text-body">
                    Only one ticket can be reserved at this limit.
                  </p>
                )}
              </div>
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
          {[
            "Free",
            "Early bird",
            "General admission",
            "Standard",
            "VIP",
            "Custom",
          ]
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
          <div className="text-sm text-body">
            Payment methods for paid tickets are managed in{" "}
            <a
              className="font-semibold text-brand-700 underline"
              href="/console/billing"
              target="_blank"
              rel="noopener noreferrer"
            >
              Billing
            </a>
            .
            <p className="mt-1 text-xs">
              At checkout · {globalMethods.join(", ") || "None enabled"}
            </p>
          </div>
        )}
      </div>
    </Panel>
  );
}
