import type { Metadata } from "next";
import { LegalDocument } from "@/components/public/legal-document";

export const metadata: Metadata = {
  title: "Payment terms",
  description:
    "Working draft, pending client approval, of how FutureFlip confirms masterclass payments. Fees and refunds are not set.",
};

export default function PaymentTermsPage() {
  return (
    <LegalDocument
      currentHref="/payment-terms"
      title="Payment terms"
      description="A working draft on class seats, manual payment confirmation and refunds that are not set."
      lede="Reserving a masterclass seat does not confirm it. On a paid class, staff confirm the place only after they see that the money arrived. This page does not state a fee."
      sections={[
        {
          heading: "Where fees stand",
          body: [
            "Class fees, dates and venues show as “To be announced” until FutureFlip publishes them.",
            "This page does not name a price, a currency amount or a receiving account. Do not send money to a number that is not shown inside the registration flow.",
            "A free class can be confirmed at once. A paid class stays pending until staff confirm it.",
          ],
        },
        {
          heading: "How a seat is confirmed",
          body: [
            "The first version shows Orange Money, Afrimoney or cash instructions at registration and asks for a transaction reference.",
            "Typing a reference does not unlock the class, the chat or the resources. An admin must check that the funds arrived, then confirm the seat.",
            "The result appears in the member dashboard. An email receipt depends on a company email address, which is to be announced.",
          ],
        },
        {
          heading: "Online checkout later",
          body: [
            "A later version may replace the manual step with Monime checkout. Access would be confirmed from a verified payment notice, after the amount is checked, not from a typed reference.",
            "That checkout is not live in this draft.",
          ],
        },
        {
          heading: "Refunds and cancellation",
          body: [
            "A refund and cancellation policy has to be written and approved by the client before the platform charges anyone.",
            "Until then, this page cannot say whether a fee is refundable, or how long a decision takes.",
            "A class may have a seat limit. A reservation is not a guaranteed place until the seat is confirmed.",
          ],
        },
        {
          heading: "Still open",
          body: [
            "Still open: fee amounts, receiving accounts, refunds, cancellations, and when online checkout replaces manual confirmation.",
            "Payment terms sit on their own page so those questions are not folded into the general terms. They remain a draft until the client approves them.",
          ],
        },
      ]}
    />
  );
}
