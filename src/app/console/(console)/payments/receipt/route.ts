import { getStaff } from "@/lib/cms";
import { receiptCode } from "@/lib/customer-payments";
import { receiptResponse } from "@/lib/receipt-response";
import { loadPayments } from "../data";
export async function GET(request: Request) {
  const { data: code } = receiptCode.safeParse(
    new URL(request.url).searchParams.get("code"),
  );
  const row =
    code && (await getStaff())?.role === "owner"
      ? (await loadPayments({ code }, 1))?.rows[0]
      : null;
  return receiptResponse(code, row);
}
