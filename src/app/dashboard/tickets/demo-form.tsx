"use client";
import { useActionState, useState } from "react";
import { simulateTicket } from "./demo-action";
import { ticketPrice } from "@/lib/tickets";
import { Payment } from "./payment";
import { inputClass, Field } from "@/components/admin/ui";

export function DemoForm({
  event,
  slug,
  tier,
  price,
  methods,
  member,
}: {
  event: string;
  slug: string;
  tier: string;
  price: number;
  methods: string[];
  member?: { name: string; email: string };
}) {
  const [error, action, pending] = useActionState(simulateTicket, "");
  const [review, setReview] = useState<{
    name: string;
    email: string;
    method: string;
  }>();
  const button =
    "min-h-12 cursor-pointer rounded-full bg-mic-gold px-6 text-sm font-semibold text-stage disabled:opacity-60";
  return (
    <form
      action={action}
      onSubmit={(ev) => {
        if (!review) {
          ev.preventDefault();
          const form = new FormData(ev.currentTarget);
          setReview({
            name: String(form.get("holder")).trim(),
            email: member?.email ?? String(form.get("email")),
            method: String(form.get("method") ?? "Free"),
          });
        }
      }}
      className="space-y-5"
    >
      <input type="hidden" name="role" value={member ? "member" : "guest"} />
      <input type="hidden" name="event" value={event} />
      <input type="hidden" name="tier" value={tier} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="price" value={price} />
      <fieldset
        hidden={!!review}
        disabled={!!review}
        className="space-y-4 min-w-0"
      >
        <h3 className="font-semibold">
          {member ? "Member details" : "Guest checkout"}
        </h3>
        <Field label="Name on ticket">
          <input
            required
            name="holder"
            placeholder="Enter name"
            maxLength={80}
            pattern={".*\\S.*"}
            defaultValue={member?.name}
            autoComplete="name"
            className={inputClass}
          />
        </Field>
        {member ? (
          <p className="text-sm text-body">{member.email}</p>
        ) : (
          <Field
            label="Email address"
            hint="Use a sample address. No email will be sent."
          >
            <input
              required
              type="email"
              autoComplete="off"
              name="email"
              maxLength={254}
              placeholder="guest@example.com"
              className={inputClass}
            />
          </Field>
        )}
        {price > 0 && (
          <Payment methods={methods} instructions="" sandbox={false} preview />
        )}
        {(!price || methods.length > 0) && (
          <button className={button}>Review ticket</button>
        )}
      </fieldset>
      {review && (
        <div className="space-y-4">
          <h3 className="font-semibold">Review your ticket</h3>
          <input type="hidden" name="holder" value={review.name} />
          {!member && <input type="hidden" name="email" value={review.email} />}
          {price > 0 && (
            <input type="hidden" name="method" value={review.method} />
          )}
          <p>
            {review.name}
            <br />
            <span className="text-sm text-body">{review.email}</span>
          </p>
          <p>
            {review.method} · {ticketPrice(price)}
          </p>
          <p className="text-sm text-body">
            This simulation skips the payment provider. No money will move.
          </p>
          {error && (
            <p role="alert" className="font-semibold text-brand-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button disabled={pending} className={button}>
              {pending
                ? "Preparing ticket…"
                : price
                  ? "Simulate payment"
                  : "Confirm demo ticket"}
            </button>
            <button
              type="button"
              className="min-h-11 px-3 font-semibold"
              disabled={pending}
              onClick={() => setReview(undefined)}
            >
              Edit details
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
