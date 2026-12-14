import { z } from "zod";
export const receiptCode = z.string().regex(/^FFP-[A-F0-9]{16}$/);
export const kinds = { ticket: "Ticket", class: "Masterclass", vote: "Vote" };
export const states = {
  due: "Payment due",
  pending: "Checkout pending",
  review: "Under review",
  paid: "Paid",
  rejected: "Rejected",
  cancelled: "Cancelled",
  refunded: "Refunded",
};
export const transactions = z.array(
  z.object({
    code: receiptCode,
    kind: z.enum(["ticket", "vote", "class"]),
    destination: z.uuid(),
    title: z.string(),
    minor: z.number().int().positive(),
    currency: z.string().regex(/^[A-Z]{3}$/),
    method: z.string().nullable(),
    reference: z.string().nullable(),
    reason: z.string().nullable().optional(),
    status: z.enum([
      "due",
      "pending",
      "review",
      "paid",
      "rejected",
      "cancelled",
      "refunded",
    ]),
    created: z.iso.datetime({ offset: true }),
    paid: z.iso.datetime({ offset: true }).nullable(),
    refunded: z.iso.datetime({ offset: true }).nullable(),
  }),
);
export type Payment = z.infer<typeof transactions>[number];
export function amount(minor: number, currency: string) {
  return (
    currency +
    " " +
    (minor / 100).toLocaleString("en-GB", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
export function paymentDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Africa/Freetown",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function totals(rows: Payment[]) {
  const byCurrency = new Map<
    string,
    { paid: number; pending: number; refunded: number }
  >();
  for (const { status, currency, minor } of rows) {
    if (status === "cancelled" || status === "rejected") continue;
    const subtotal = byCurrency.get(currency) ?? {
      paid: 0,
      pending: 0,
      refunded: 0,
    };
    subtotal[status === "paid" || status === "refunded" ? status : "pending"] +=
      minor;
    byCurrency.set(currency, subtotal);
  }
  return Array.from(byCurrency, ([currency, values]) => ({
    currency,
    ...values,
  }));
}
