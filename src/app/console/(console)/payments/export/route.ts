import { getStaff } from "@/lib/cms";
import { loadPayments } from "../data";
import { csvLine, parseFilters } from "../model";
import { states, kinds } from "@/lib/customer-payments";
export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if ((await getStaff())?.role !== "owner")
    return new Response(null, { status: 404, headers });
  const { data: filters } = parseFilters(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!filters) return new Response(null, { status: 400, headers });
  const lines = [
    csvLine([
      "Transaction",
      "Created",
      "Customer",
      "Email",
      "Buyer",
      "Category",
      "Item",
      "Method",
      "Reference",
      "Currency",
      "Amount",
      "Status",
      "Paid",
      "Refunded",
      "Duplicate reference",
      "Amount mismatch",
    ]),
  ];
  let offset = 0;
  while (true) {
    const data = await loadPayments(filters, 0, offset);
    if (!data) return new Response(null, { status: 503, headers });
    for (const r of data.rows)
      lines.push(
        csvLine([
          r.code,
          r.created,
          r.customer,
          r.email,
          r.guest ? "Guest" : "Member",
          kinds[r.kind],
          r.title,
          r.method,
          r.reference,
          r.currency,
          (r.minor / 100).toFixed(2),
          states[r.status],
          r.paid,
          r.refunded,
          String(r.duplicate),
          String(r.mismatch),
        ]),
      );
    offset += data.rows.length;
    if (!data.rows.length || offset >= data.count) break;
  }
  return new Response("\uFEFF" + lines.join(""), {
    headers: {
      ...headers,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="futureflip-payments.csv"',
    },
  });
}
