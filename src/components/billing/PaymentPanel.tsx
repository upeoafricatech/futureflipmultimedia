import { paymentHistory } from "@/lib/payment-history";
import { PaymentHistory } from "./PaymentHistory";
export async function PaymentPanel({ guest }: { guest: boolean }) {
  const rows = await paymentHistory(guest);
  return rows ? (
    <PaymentHistory rows={rows} guest={guest} />
  ) : (
    <p role="alert">
      Payment history is unavailable. Refresh the page or verify your session
      again.
    </p>
  );
}
