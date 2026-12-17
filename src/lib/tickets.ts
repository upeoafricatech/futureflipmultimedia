import {
  hosted,
  onlineMethods,
  type Online,
  paymentOptions,
  type Offline,
} from "./offline";
import { z } from "zod";
export const paymentMethods = [
  "Monime",
  "Orange Web",
  "Orange Money",
  "Afrimoney",
  "Cash",
] as const;
// Only demos and legacy offline instructions use the event selection.
export function ticketCheckoutMethods(
  configured: string[],
  demo: boolean,
  available: Online,
  instructions?: string,
  offline: Offline = null,
) {
  if (demo) return configured;
  if (offline !== null) return paymentOptions(available, offline);
  const legacy = instructions?.trim()
    ? configured.filter((m) => !hosted(m))
    : [];
  return [...onlineMethods(available), ...legacy];
}
export const ticketTiers = z
  .array(
    z
      .object({
        id: z.uuid(),
        name: z.string().trim().min(1, "Name the ticket").max(50),
        description: z.string().trim().max(180),
        price: z.number().min(0).max(9999999).multipleOf(0.01),
        limit: z.number().int().min(1).max(1000000).nullable(),
        opens: z.iso.datetime().nullable(),
        closes: z.iso.datetime().nullable(),
      })
      .refine((t) => t.price === 0 || t.limit !== null, {
        path: ["limit"],
        message: "Paid tickets require a sales quantity",
      })
      .refine(
        (t) => !t.opens || !t.closes || t.opens < t.closes,
        "Sales must end after they open",
      ),
  )
  .max(20)
  .refine(
    (a) =>
      new Set(a.map((t) => t.name.toLowerCase())).size === a.length &&
      new Set(a.map((t) => t.id)).size === a.length,
    "Ticket names must be different",
  );
export type Tier = z.infer<typeof ticketTiers>[number];
export function tiers(value: unknown) {
  const result = ticketTiers.safeParse(value);
  return result.success ? result.data : [];
}
export function ticketPrice(amount: number) {
  return amount
    ? "SLE " +
        amount.toLocaleString("en-SL", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
    : "Free";
}
export function availability(t: Tier, reserved: number, now: number) {
  if (t.closes && Date.parse(t.closes) <= now) return "Sales ended";
  if (t.opens && Date.parse(t.opens) > now) return "Coming soon";
  if (t.limit !== null && reserved >= t.limit) return "Sold out";
  return null;
}

// Display only. Check-in always looks up the full identifier on the staff host.
export function ticketReference(id: string) {
  const code = id.replaceAll("-", "").toUpperCase();
  return (
    "FF-" + code.slice(0, 4) + "-" + code.slice(4, 8) + "-" + code.slice(-4)
  );
}
export function ticketQR(id: string, demo: boolean, host: string) {
  return demo
    ? "FutureFlip DEMO / NO ADMISSION / " + ticketReference(id)
    : host + "/console/ticket/" + id;
}

export function demoAvailable(
  event: {
    ticket_demo: boolean;
    cancelled: boolean;
    registration_closes_at: string | null;
    ends_at: string | null;
    starts_at: string | null;
  },
  tier: Tier,
  reserved: number,
  now: number,
) {
  return (
    !!event.starts_at &&
    event.ticket_demo &&
    !event.cancelled &&
    now <
      Date.parse(
        event.registration_closes_at || event.ends_at || event.starts_at,
      ) &&
    availability(tier, reserved, now) === null
  );
}

export function ticketVenue(event: { venue: string | null; mode?: string }) {
  return (
    event.venue?.trim() ||
    (event.mode === "online" ? "Online" : "Venue to be announced")
  );
}

export function ticketOrigin(location: Pick<Location, "hostname" | "origin">) {
  return ["localhost", "127.0.0.1"].includes(location.hostname)
    ? location.origin
    : "https://" +
        (process.env.NEXT_PUBLIC_ADMIN_HOST ||
          "console.futureflipmultimedia.com");
}
