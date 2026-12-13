"use client";
import { useState, useTransition } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { Check, Search } from "lucide-react";
export function useMutation() {
  const [error, message] = useState("");
  const [busy, start] = useTransition();
  function run(action: () => Promise<string>, done?: () => void) {
    message("");
    start(async () => {
      try {
        const result = await action();
        if (result) message(result);
        else done?.();
      } catch {
        message("Unable to save. Reload and check your connection.");
      }
    });
  }
  return { error, busy, run };
}
export function FormActions({
  busy,
  error,
  cancel,
  label,
}: {
  busy: boolean;
  error: string;
  cancel: () => void;
  label: string;
}) {
  return (
    <div className="col-span-full border-t border-line pt-4">
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <AdminBtn variant="ghost" disabled={busy} onClick={cancel}>
          Cancel
        </AdminBtn>
        <AdminBtn
          type="submit"
          className="h-11"
          pending={busy}
          icon={<Check />}
        >
          {label}
        </AdminBtn>
      </div>
    </div>
  );
}
export function Filter({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search className="absolute left-3 top-3 size-4 text-muted" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass + " pl-10!"}
      />
    </div>
  );
}
export const formClass =
  "grid min-w-0 gap-5 rounded-xl border border-line bg-white p-4 text-sm font-medium sm:grid-cols-2 sm:p-6 [&_label]:grid [&_label]:min-w-0 [&_label]:content-start [&_label]:gap-2";
export const panel =
  "divide-y divide-line overflow-hidden rounded-xl border border-line bg-white";
export const pill =
  "inline-flex w-fit items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 capitalize";
