"use client";
import { WizardSteps } from "@/components/admin/WizardSteps";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { ArrowLeft, ArrowRight, Check, Search } from "lucide-react";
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
export function GuidedForm({
  title,
  steps,
  children,
  onSave,
  busy,
  error,
  cancel,
  label,
  issues = [],
}: {
  title: string;
  steps: string[];
  children: ReactNode[];
  onSave: (data: FormData) => void;
  busy: boolean;
  error: string;
  cancel: () => void;
  label: string;
  issues?: (string | undefined | false)[];
}) {
  const [step, setStep] = useState(0);
  const [warning, warn] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const last = steps.length - 1;
  function move(next: number) {
    if (busy || !ref.current) return;
    const form = ref.current;
    warn("");
    if (next > step) {
      const panes = form.querySelectorAll<HTMLElement>("[data-step]");
      for (let i = 0; i < next; i++) {
        const invalid = panes[i].querySelector<HTMLInputElement>(
          ":invalid:not(fieldset)",
        );
        if (invalid || issues[i]) {
          setStep(i);
          warn(issues[i] && !invalid ? String(issues[i]) : "");
          requestAnimationFrame(() => {
            if (invalid) invalid.reportValidity();
            else form.querySelector<HTMLElement>('[role="alert"]')?.focus();
          });
          return;
        }
      }
    }
    if (next > last) {
      onSave(new FormData(form));
      return;
    }
    setStep(next);
    requestAnimationFrame(() =>
      form.querySelector<HTMLElement>('[aria-current="step"]')?.focus(),
    );
  }
  return (
    <form
      ref={ref}
      noValidate
      className={formClass}
      onSubmit={(e) => {
        e.preventDefault();
        move(step + 1);
      }}
    >
      <div className="col-span-full flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="shrink-0 text-xs text-body">
          Step {step + 1} of {steps.length}
        </span>
      </div>
      <div className="col-span-full border-b border-line pb-5">
        <WizardSteps steps={steps} current={step} onPick={move} />
      </div>
      {children.map((child, index) => (
        <div
          data-step={index}
          role="group"
          aria-label={steps[index]}
          key={steps[index]}
          hidden={index !== step}
          className={
            index === step
              ? "col-span-full grid min-w-0 gap-5 sm:grid-cols-2"
              : "hidden"
          }
        >
          {child}
        </div>
      ))}
      {(warning || (step === last && error)) && (
        <p
          tabIndex={-1}
          className="col-span-full text-sm text-red-700"
          role="alert"
        >
          {warning || error}
        </p>
      )}
      <div className="col-span-full flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          disabled={busy}
          className="mr-auto min-h-11 text-sm text-body hover:underline"
          onClick={cancel}
        >
          Cancel
        </button>
        {step > 0 && (
          <AdminBtn
            className="h-11"
            variant="ghost"
            disabled={busy}
            onClick={() => move(step - 1)}
            icon={<ArrowLeft />}
          >
            Back
          </AdminBtn>
        )}
        <AdminBtn
          type="submit"
          className="h-11"
          pending={busy}
          icon={step === last ? <Check /> : <ArrowRight />}
        >
          {step === last ? label : "Next"}
        </AdminBtn>
      </div>
    </form>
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
