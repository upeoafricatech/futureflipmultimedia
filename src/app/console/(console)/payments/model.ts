import { z } from "zod";
import { receiptCode, transactions } from "@/lib/customer-payments";

const payment = transactions.element;
export const filters = z
  .object({
    q: z.string().trim().max(100),
    source: z.uuid(),
    code: receiptCode,
    status: payment.shape.status,
    kind: payment.shape.kind,
    buyer: z.enum(["guest", "member"]),
    method: z.enum([
      "Orange Web",
      "Cash",
      "Orange Money",
      "Afrimoney",
      "Monime",
    ]),
    flag: z.literal("yes"),
    from: z.iso.date(),
    to: z.iso.date(),
  })
  .partial()
  .refine((f) => !f.from || !f.to || f.from <= f.to);
export type Filters = z.infer<typeof filters>;
export function parseFilters(params: Record<string, unknown>) {
  return filters.safeParse(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "")),
  );
}
export function pathFor(filter: Filters, page = 1, path = "/console/payments") {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter))
    if (value) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  return path + (params.size ? "?" + params : "");
}
export const financeRow = payment.extend({
  source: z.uuid(),
  revision: z.int(),
  customer: z.string().nullable(),
  email: z.string().nullable(),
  guest: z.boolean(),
  duplicate: z.boolean(),
  mismatch: z.boolean(),
  locked: z.string().nullable(),
  history: z.array(
    z.object({
      status: payment.shape.status,
      stamp: z.string(),
      reviewer: z.string().nullable(),
      reason: z.string().nullable(),
      refundRef: z.string().nullable(),
    }),
  ),
  previous: z.array(
    z.object({
      status: payment.shape.status,
      changedAt: z.string(),
      reference: z.string().nullable(),
      method: z.string().nullable(),
    }),
  ),
});
export type Row = z.infer<typeof financeRow>;
export const report = z.object({
  count: z.int(),
  counts: z.record(z.string(), z.int()),
  totals: z.array(
    z.object({
      currency: z.string(),
      gross: z.int(),
      review: z.int(),
      refunded: z.int(),
    }),
  ),
  rows: z.array(financeRow),
});
export const decision = z
  .object({
    code: receiptCode,
    revision: z.int().nonnegative(),
    action: z.enum(["approve", "reject", "refund"]),
    value: z.string().trim(),
    reason: z.string().trim().max(300),
    refund: z.string().trim().max(100),
    checked: z.literal(true),
  })
  .refine(
    (v) =>
      (v.action === "reject" || /^\d{1,10}(\.\d{1,2})?$/.test(v.value)) &&
      (v.action === "approve" || v.reason.length >= 3) &&
      (v.action !== "refund" || v.refund.length >= 3),
  );
export function minor(value: string) {
  const [whole, cents = ""] = value.split(".");
  return Number(whole) * 100 + Number(cents.padEnd(2, "0"));
}
export function csvLine(values: (string | null)[]) {
  return (
    values
      .map((v) => {
        const s = (v ?? "").replace(/[\r\n\t]/g, " ");
        return (
          '"' +
          (/^\s*[=+@-]/.test(s) ? "'" : "") +
          s.replaceAll('"', '""') +
          '"'
        );
      })
      .join(",") + "\r\n"
  );
}
