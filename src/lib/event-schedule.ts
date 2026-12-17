import { paymentMethods, ticketTiers } from "./tickets";
import { z } from "zod";
import { validNewsLink } from "@/content/news";

export const eventLink = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) =>
      !v ||
      validNewsLink(v) ||
      z.url({ protocol: /^https$/ }).safeParse(v).success,
    "Use a site path or an HTTPS link",
  );
const instant = z.iso.datetime({ offset: true });
const media = z
  .string()
  .trim()
  .max(500)
  .regex(/^[\w./ -]*$/);
export const eventSchema = z
  .object({
    title: z.string().trim().min(1, "Add a title").max(180),
    slug: z
      .string()
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Check the event slug"),
    summary: z.string().trim().max(600),
    category: z.string().trim().max(80),
    body: z.string().max(250000),
    mode: z.enum(["in_person", "online", "hybrid"]),
    venue: z.string().trim().max(240),
    action_url: eventLink,
    starts_at: instant.nullable(),
    ends_at: instant.nullable(),
    registration_closes_at: instant.nullable(),
    cover_path: media,
    gallery: z.array(media.min(1)).max(60),
    speakers: z
      .array(
        z.object({
          name: z.string().trim().min(1),
          role: z.string().trim(),
          photo_path: media,
        }),
      )
      .max(80),
    agenda: z
      .array(
        z.object({
          time: z.string().trim(),
          title: z.string().trim().min(1),
          detail: z.string().trim(),
        }),
      )
      .max(120),
    meta_title: z.string().trim().max(160),
    meta_description: z.string().trim().max(500),
    cancelled: z.boolean(),
    ticket_methods: z
      .array(z.enum(paymentMethods))
      .max(paymentMethods.length)
      .default([]),
    ticket_tiers: ticketTiers.default([]),
    ticket_instructions: z.string().trim().max(600).default(""),
    publication: z.enum(["draft", "scheduled", "published"]),
    publishAt: instant.nullable(),
  })
  .superRefine((v, ctx) => {
    const error = (message: string) =>
      ctx.addIssue({ code: "custom", message });
    if (v.ticket_tiers.some((t) => t.price > 0) && !v.ticket_methods.length)
      error("Enable a payment method in Billing before adding paid tickets");
    if (
      v.ticket_tiers.some((t) => t.price > 0) &&
      v.ticket_methods.some((m) => m !== "Monime" && m !== "Orange Web") &&
      !v.ticket_instructions
    )
      error("Add payment instructions for paid tickets");
    if (
      !v.starts_at &&
      (v.ends_at ||
        v.registration_closes_at ||
        v.ticket_tiers.length ||
        v.ticket_methods.length)
    ) {
      error(
        "Set a start time before adding end times, registration or tickets",
      );
    }
    if (
      v.starts_at &&
      v.ends_at &&
      Date.parse(v.ends_at) <= Date.parse(v.starts_at)
    )
      error("End time must follow the start");
    if (
      v.starts_at &&
      v.registration_closes_at &&
      Date.parse(v.registration_closes_at) >
        Date.parse(v.ends_at || v.starts_at)
    )
      error("Registration must close by the end of the event");
    if (
      v.publication === "scheduled" &&
      (!v.publishAt ||
        Date.parse(v.publishAt) <= Date.now() ||
        (v.starts_at && Date.parse(v.publishAt) >= Date.parse(v.starts_at)))
    )
      error("Choose a future publication time before the event starts");
  });
export type EventInput = z.infer<typeof eventSchema>;
export type Timing = {
  starts_at: string | null;
  ends_at: string | null;
  cancelled: boolean;
};
export function eventState(e: Timing, now = Date.now()) {
  if (e.cancelled) return "Cancelled";
  if (!e.starts_at) return "Planned";
  if (Date.parse(e.starts_at) > now) return "Upcoming";
  if (e.ends_at && Date.parse(e.ends_at) > now) return "In progress";
  if (
    !e.ends_at &&
    new Date(e.starts_at).toISOString().slice(0, 10) ===
      new Date(now).toISOString().slice(0, 10)
  )
    return "Today";
  return "Past";
}
export function publicationState(when: string | null, now = Date.now()) {
  return !when ? "draft" : Date.parse(when) > now ? "scheduled" : "published";
}
