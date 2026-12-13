"use client";

import { useEffect } from "react";
import { useState, useTransition } from "react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { JoinSubmitButton } from "@/components/ui/join-button";
import {
  submitEnquiry,
  type EnquiryActionState,
  type EnquiryField,
} from "@/features/content/actions";
import { enquiryReasons, type EnquiryTopic } from "@/features/content/schema";
import { cn } from "@/lib/utils";

const initialState: EnquiryActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const controlClass =
  "min-h-11 w-full rounded-lg border border-paper/25 bg-[#28002b] px-4 text-base text-paper placeholder:text-paper/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#05f0ff]";

export function ContactForm({
  topic,
  onClearReason,
  allowChange = true,
}: {
  topic: EnquiryTopic | null;
  onClearReason?: () => void;
  allowChange?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState(initialState);
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [pending, start] = useTransition();
  const reason = topic
    ? enquiryReasons.find((item) => item.id === topic)
    : undefined;

  useEffect(() => {
    if (state.status !== "error") return;
    const first = (
      ["topic", "name", "contact", "detail", "message"] as const
    ).find((field) => state.fieldErrors[field]);
    if (!first) return;
    document.getElementById(first)?.focus();
  }, [state]);

  if (!topic || !reason) {
    return (
      <div className="rounded-xl border border-dashed border-paper/20 bg-night/30 px-5 py-8">
        <p className="text-lg text-paper">Select a reason for contact.</p>
        <p className="mt-2 max-w-sm text-base text-muted">
          Choose one option on the left to open the matching form fields.
        </p>
      </div>
    );
  }

  return (
    <form
      key={topic}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        data.set("challenge", token);
        start(async () => {
          try {
            const result = await submitEnquiry(initialState, data);
            setState(result);
            if (result.status === "accepted") form.reset();
          } catch {
            setState({
              ...initialState,
              status: "error",
              message: "Unable to send. Try again.",
            });
          } finally {
            setReset((n) => n + 1);
          }
        });
      }}
      noValidate
      aria-label={`Message FutureFlip about ${reason.title}`}
      className="space-y-7 [color-scheme:dark]"
    >
      <input type="hidden" name="topic" value={topic} />

      <div>
        <p className="text-sm font-semibold text-muted">Reason</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-xl font-semibold tracking-tight text-paper md:text-2xl">
            {reason.title}
          </p>
          {allowChange && onClearReason ? (
            <button
              type="button"
              className="text-sm font-semibold text-paper underline-offset-2 hover:underline"
              onClick={onClearReason}
            >
              Change
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-base text-muted">{reason.blurb}</p>
        <FieldError id="topic-error" message={state.fieldErrors.topic} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          id="name"
          label="Name"
          name="name"
          autoComplete="name"
          error={state.fieldErrors.name}
        />
        <Field
          id="contact"
          label="Phone or email"
          name="contact"
          autoComplete="on"
          placeholder="How we can reply"
          error={state.fieldErrors.contact}
        />
      </div>

      {reason.detailLabel ? (
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={`${reason.id}-detail`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Field
              id="detail"
              label={reason.detailLabel}
              name="detail"
              required={Boolean(reason.detailRequired)}
              placeholder={reason.detailPlaceholder}
              error={state.fieldErrors.detail}
            />
          </motion.div>
        </AnimatePresence>
      ) : (
        <input type="hidden" name="detail" value="" />
      )}

      <div>
        <label
          htmlFor="message"
          className="mb-2 block text-sm font-semibold text-paper"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          aria-required="true"
          aria-invalid={Boolean(state.fieldErrors.message)}
          aria-describedby={
            state.fieldErrors.message ? "message-error" : undefined
          }
          placeholder="What should we know?"
          className={cn(
            controlClass,
            "min-h-32 resize-y py-3",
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
        <span>Email me about shows and masterclasses.</span>
      </label>

      {(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
        process.env.NODE_ENV === "production") && (
        <TurnstileField
          action="contact"
          theme="dark"
          onToken={setToken}
          resetSignal={reset}
        />
      )}
      <JoinSubmitButton pending={pending} disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </JoinSubmitButton>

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
  required = true,
}: {
  id: EnquiryField;
  label: string;
  name: EnquiryField;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-paper"
      >
        {label}
        {!required ? (
          <span className="ml-2 font-normal text-muted">Optional</span>
        ) : null}
      </label>
      <input
        id={id}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-required={required}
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
