"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  submitEnquiry,
  type EnquiryActionState,
  type EnquiryField,
} from "@/features/content/actions";
import { enquiryTopics } from "@/features/content/schema";
import { cn } from "@/lib/utils";

const initialState: EnquiryActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const controlClass =
  "min-h-11 w-full border-b border-paper/25 bg-transparent px-0 text-lg text-paper placeholder:text-muted/70";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitEnquiry,
    initialState,
  );

  useEffect(() => {
    if (state.status !== "error") return;
    const first = (["name", "contact", "topic", "message"] as const).find(
      (field) => state.fieldErrors[field],
    );
    if (!first) return;
    document.getElementById(first)?.focus();
  }, [state]);

  return (
    <form
      action={formAction}
      noValidate
      aria-label="Message FutureFlip"
      className="space-y-8 [color-scheme:dark]"
    >
      <div className="grid gap-7 sm:grid-cols-2">
        <Field
          id="name"
          label="Name"
          name="name"
          autoComplete="name"
          error={state.fieldErrors.name}
        />
        <Field
          id="contact"
          label="Contact"
          name="contact"
          autoComplete="on"
          placeholder="Phone or email"
          error={state.fieldErrors.contact}
        />
      </div>

      <div>
        <label htmlFor="topic" className="mb-2 block text-sm text-muted">
          Topic
        </label>
        <div className="relative">
          <select
            id="topic"
            name="topic"
            defaultValue=""
            aria-required="true"
            aria-invalid={Boolean(state.fieldErrors.topic)}
            aria-describedby={
              state.fieldErrors.topic ? "topic-error" : undefined
            }
            className={cn(
              controlClass,
              "appearance-none pr-10",
              state.fieldErrors.topic && "border-on-air",
            )}
          >
            <option value="">Choose a topic</option>
            {enquiryTopics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted"
          />
        </div>
        <FieldError id="topic-error" message={state.fieldErrors.topic} />
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-sm text-muted">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          aria-required="true"
          aria-invalid={Boolean(state.fieldErrors.message)}
          aria-describedby={
            state.fieldErrors.message ? "message-error" : undefined
          }
          className={cn(
            controlClass,
            "min-h-36 resize-y py-3",
            state.fieldErrors.message && "border-on-air",
          )}
        />
        <FieldError id="message-error" message={state.fieldErrors.message} />
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-paper">
        <input
          type="checkbox"
          name="updatesOptIn"
          className="size-5 shrink-0 accent-mic-gold"
        />
        <span>Keep me posted on shows and classes.</span>
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button
          type="submit"
          disabled={pending}
          size="lg"
          className="w-full sm:w-auto"
        >
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={cn(
            "text-sm",
            state.status === "error" ? "text-on-air" : "text-mic-gold",
          )}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  id,
  label,
  name,
  error,
  placeholder,
  autoComplete,
}: {
  id: EnquiryField;
  label: string;
  name: EnquiryField;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(controlClass, error && "border-on-air")}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm text-on-air">
      {message}
    </p>
  );
}
