import { z } from "zod";
import { ticketReference } from "./tickets";
const nullable = z.string().nullable();
export const attendee = z.object({
  id: z.uuid(),
  source: z.enum(["pass", "order"]),
  buyer: z.enum(["Member", "Guest", "Legacy"]),
  name: nullable,
  email: z.string(),
  company: nullable,
  phone: nullable,
  tier: z.string(),
  quantity: z.number(),
  amount: z.number(),
  currency: z.string(),
  code: nullable,
  state: z.string(),
  demo: z.boolean(),
  checked: nullable,
  operator: nullable,
  voided: nullable,
  reason: nullable,
  invalidator: nullable,
  created: z.string(),
  issued: z.boolean(),
  method: nullable,
});
export type Attendee = z.infer<typeof attendee>;
export const reasons = [
  "Holder request",
  "Issued in error",
  "Invalid ticket",
] as const;
export function reference(r: Attendee) {
  return r.code || ticketReference(r.id);
}
export function admission(r: Attendee, closed: boolean) {
  if (r.demo) return "Demo";
  if (r.state === "rejected") return r.issued ? "Refunded" : "Rejected";
  if (r.voided) return "Voided";
  if (r.checked || r.state === "used") return "Checked in";
  if (r.state === "pending") return "Pending";
  if (r.state === "review") return "Review";
  if (r.state === "failed") return "Failed";
  return !closed && ["issued", "paid"].includes(r.state)
    ? "Ready"
    : "Unavailable";
}
export function lookup(rows: Attendee[], value: string, origin: string) {
  const text = value.trim();
  if (!text || text.length > 500 || text.startsWith("FutureFlip DEMO"))
    return null;
  const prefix = origin + "/console/ticket/";
  const id = text.startsWith(prefix) ? text.slice(prefix.length) : text;
  if (text.startsWith(prefix) && !z.uuid().safeParse(id).success) return null;
  if (!text.startsWith(prefix) && text.includes("://")) return null;
  const matches = text.startsWith(prefix)
    ? rows.filter((r) => r.source === "pass" && r.id === id.toLowerCase())
    : rows.filter((r) => reference(r).toUpperCase() === text.toUpperCase());
  return matches.length === 1 ? matches[0] : null;
}
export function rosterCsv(rows: Attendee[], closed: boolean) {
  return [
    [
      "Name",
      "Email",
      "Phone",
      "Company",
      "Buyer",
      "Category",
      "Quantity",
      "Reference",
      "Status",
      "Currency",
      "Amount",
      "Method",
      "Booked",
      "Checked in",
      "Checked by",
      "Voided",
      "Voided by",
      "Reason",
    ],
    ...rows.map((r) => [
      r.name,
      r.email,
      r.phone,
      r.company,
      r.buyer,
      r.tier,
      r.quantity,
      reference(r),
      admission(r, closed),
      r.currency,
      r.amount,
      r.method,
      r.created,
      r.checked,
      r.operator,
      r.voided,
      r.invalidator,
      r.reason,
    ]),
  ]
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return (
            '"' +
            (/^\s*[=+@-]/.test(s) ? "'" : "") +
            s.replaceAll('"', '""') +
            '"'
          );
        })
        .join(","),
    )
    .join("\r\n");
}
