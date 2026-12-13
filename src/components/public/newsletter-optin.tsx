"use client";

import { TurnstileField } from "@/components/security/TurnstileField";
import { subscribeToUpdates } from "@/features/content/actions";
import Link from "next/link";
import { Mail } from "lucide-react";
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
};

export function NewsletterOptIn({
  id,
  title = "Stay close to the next show",
  description = "Voting rounds, live streams and masterclass registration openings.",
  submitLabel = "Notify me",
  className,
}: NewsletterOptInProps) {
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [started, start] = useState(false);
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [status, setStatus] = useState<"idle" | "error" | "saved">("idle");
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

    setPending(true);
    try {
      const problem = await subscribeToUpdates({ email, token });
      if (problem) {
        setStatus("error");
        setMessage(problem);
        return;
      }
      form.reset();
      setStatus("saved");
      setMessage("Thanks for signing up.");
    } catch {
      setStatus("error");
      setMessage("Try again in a moment.");
    } finally {
      setReset((n) => n + 1);
      setPending(false);
    }
  }

  return (
    <div className={cn("w-full max-w-xl", className)}>
      {title ? (
        <h2 className="font-display text-[2rem] leading-tight text-balance text-paper md:text-[2.5rem] md:leading-none">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p className="mt-3 max-w-md text-base text-muted">{description}</p>
      ) : null}
      <form
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-3"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="min-w-0">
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
            maxLength={254}
            onFocus={() => start(true)}
            placeholder="Your email"
            className="block min-h-12 w-full rounded-[var(--radius-control)] border border-paper/20 bg-night px-4 text-base text-paper placeholder:text-muted"
          />
        </div>
        <Button type="submit" disabled={pending} size="lg">
          <Mail aria-hidden className="size-5 shrink-0" />
          {pending ? "Saving" : submitLabel}
        </Button>
        {started &&
          (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
            process.env.NODE_ENV === "production") && (
            <div className="col-span-full">
              <TurnstileField
                action="newsletter"
                theme="dark"
                onToken={setToken}
                resetSignal={reset}
              />
            </div>
          )}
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
          {status === "saved" && (
            <>
              {" "}
              Previously unsubscribed?{" "}
              <Link className="underline" href="/dashboard/notifications">
                Rejoin in your account
              </Link>
            </>
          )}
        </p>
      ) : null}
    </div>
  );
}
