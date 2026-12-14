import "server-only";
import { receiptCode } from "./customer-payments";
import { paymentHistory } from "./payment-history";
import { receiptPdf } from "./receipt";
export async function download(request: Request, guest: boolean) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  const { data: code } = receiptCode.safeParse(
    new URL(request.url).searchParams.get("code"),
  );
  const row = code ? (await paymentHistory(guest, code))?.[0] : null;
  if (!row || row.code !== code || !["paid", "refunded"].includes(row.status))
    return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(await receiptPdf(row)), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + code + '.pdf"',
    },
  });
}
