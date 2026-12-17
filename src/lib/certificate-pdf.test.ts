import { expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { certificatePdf } from "./certificate-pdf";

const issued = {
  name: "Test recipient",
  title: "Test masterclass",
  code: "30000000-0000-4000-8000-000000000033",
  issued: "2026-01-01T00:00:00Z",
  revoked: null,
};

it.each([
  ["ISSUED", issued, true],
  ["PREVIEW", { ...issued, code: null, issued: null }, false],
  ["REVOKED", { ...issued, revoked: issued.issued }, false],
] as const)(
  "renders a private %s PDF with QR only for valid awards",
  async (status, row, qr) => {
    const response = await certificatePdf(row, true);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("content-disposition")).toContain("inline");
    const pdf = await PDFDocument.load(await response.arrayBuffer());
    expect(pdf.getTitle()).toContain(status);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getPage(0).node.Resources()?.toString().includes("/Image")).toBe(
      qr,
    );
  },
);
