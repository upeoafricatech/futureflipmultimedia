import { readFile } from "node:fs/promises";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { amount, kinds, paymentDate, type Payment } from "./customer-payments";

export async function receiptPdf(row: Payment) {
  if (row.status !== "paid" && row.status !== "refunded")
    throw Error("Unsettled payment");
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(
    await readFile(
      process.cwd() +
        "/node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff",
    ),
    { subset: true },
  );
  const page = pdf.addPage([595, 842]);
  const studio = rgb(44 / 255, 8 / 255, 51 / 255),
    gold = rgb(245 / 255, 184 / 255, 46 / 255);
  const refund = row.status === "refunded";
  const title =
    (row.method === "Monime" || row.method === "Orange Web") &&
    row.reference?.startsWith("TEST-")
      ? "Sandbox · No charge"
      : refund
        ? "Refund receipt"
        : "Payment receipt";
  pdf.setTitle(title + " " + row.code);
  page.drawRectangle({ x: 0, y: 720, width: 595, height: 122, color: studio });
  page.drawText("FutureFlip Multimedia", {
    x: 40,
    y: 790,
    font,
    size: 18,
    color: gold,
  });
  page.drawText(title, { x: 40, y: 748, font, size: 30, color: rgb(1, 1, 1) });
  let y = 670;
  function field(label: string, value: string) {
    page.drawText(label, { x: 40, y, font, size: 12, color: studio });
    let line = "";
    for (const char of value.replace(/\s+/g, " ")) {
      if (font.widthOfTextAtSize(line + char, 14) > 350) {
        page.drawText(line, { x: 195, y, font, size: 14, color: studio });
        line = "";
        y -= 20;
      }
      line += char;
    }
    page.drawText(line, { x: 195, y, font, size: 14, color: studio });
    y -= 43;
  }
  field("Receipt number", row.code);
  field(kinds[row.kind], row.title);
  field("Order date", paymentDate(row.created));
  if (row.paid) field("Paid on", paymentDate(row.paid));
  if (refund && row.refunded) field("Refunded on", paymentDate(row.refunded));
  if (row.method) field("Payment method", row.method);
  if (row.reference) field("Reference", row.reference);
  field(
    refund ? "Amount refunded" : "Amount paid",
    amount(row.minor, row.currency),
  );
  page.drawText(
    "For help, quote your receipt number to support@futureflipmultimedia.com.",
    { x: 40, y: 60, font, size: 12, color: studio },
  );
  return pdf.save();
}
