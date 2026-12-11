"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type NewsletterOptInProps = {
  id?: string;
  title?: string;
  description?: string;
  submitLabel?: string;
  className?: string;
  onSubscribe?: (email: string) => Promise<void>;
};

export function NewsletterOptIn({
  id,
  title = "Stay close to the next show.",
  description = "Voting rounds, live streams and masterclass registration openings.",
  submitLabel = "Notify me",
  className,
  onSubscribe,
}: NewsletterOptInProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [status, setStatus] = useState<"idle" | "error" | "saved" | "held">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();

    if (!emailPattern.test(email)) {
      setStatus("error");
      setMessage("Enter a valid email.");
      return;
    }

    if (!onSubscribe) {
      setStatus("held");
      setMessage(
        "Thanks. This list is not open yet, so your email was not saved.",
      );
      return;
    }

    setPending(true);
    try {
      await onSubscribe(email);
      form.reset();
      setStatus("saved");
      setMessage("You're on the list.");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : "Try again in a moment.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("w-full max-w-xl", className)}>
      {title ? (
        <h2 className="font-display text-[2rem] leading-none text-paper md:text-[2.5rem]">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p className="mt-3 max-w-md text-base text-muted">{description}</p>
      ) : null}
      <form
        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="min-w-0 flex-1">
          <label className="sr-only" htmlFor={fieldId}>
            Email
          </label>
          <input
            id={fieldId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="Your email"
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-paper/20 bg-night px-4 text-base text-paper placeholder:text-muted"
          />
        </div>
        <Button type="submit" disabled={pending} className="shrink-0">
          {pending ? "Sending" : submitLabel}
        </Button>
      </form>
      {message ? (
        <p
          role="status"
          className={cn(
            "mt-3 text-base",
            status === "error" ? "text-paper" : "text-muted",
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
