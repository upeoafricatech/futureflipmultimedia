import { paymentHistory } from "@/lib/payment-history";
import { PaymentHistory } from "./PaymentHistory";
export async function PaymentPanel({
  guest,
  code,
}: {
  guest: boolean;
  code?: string;
}) {
  const rows = await paymentHistory(guest);
  return rows ? (
    <PaymentHistory key={code} code={code} rows={rows} guest={guest} />
  ) : (
    <p role="alert">
      Payment history is unavailable. Refresh the page or verify your session
      again.
    </p>
  );
}
