import { it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { receiptPdf } from "./receipt";
import { transactions, totals, type Payment } from "./customer-payments";
const row: Payment = {
  kind: "ticket",
  code: "FFP-0123456789ABCDEF",
  destination: "40000000-0000-4000-8000-000000000001",
  title: "Lumière · VIP",
  minor: 1535,
  currency: "SLE",
  method: "Afrimoney",
  reference: "test",
  status: "paid",
  created: "2026-01-01T00:00:00+00:00",
  paid: "2026-01-02T00:00:00+00:00",
  refunded: null,
};
it("keeps currencies, refunds and unsettled amounts separate", () => {
  expect(
    totals(
      transactions.parse([
        row,
        { ...row, status: "rejected" },
        { ...row, status: "cancelled" },
        { ...row, status: "review" },
        { ...row, status: "due" },
        { ...row, status: "refunded" },
        { ...row, currency: "USD" },
      ]),
    ),
  ).toEqual([
    { currency: "SLE", paid: 1535, pending: 3070, refunded: 1535 },
    { currency: "USD", paid: 1535, pending: 0, refunded: 0 },
  ]);
});
it("renders distinct readable payment and refund PDFs and rejects pending payments", async () => {
  for (const status of ["paid", "refunded"] as const) {
    const doc = await PDFDocument.load(await receiptPdf({ ...row, status }));
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getTitle()).toBe(
      (status === "paid" ? "Payment" : "Refund") + " receipt " + row.code,
    );
  }
  await expect(receiptPdf({ ...row, status: "pending" })).rejects.toThrow(
    "Unsettled",
  );
});
