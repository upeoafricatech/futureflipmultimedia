import type { Metadata } from "next";
import { PolicyDocument } from "@/components/public/policy-document";
import {
  paymentTermsSections,
  paymentTermsUpdated,
} from "@/content/payment-terms";

export const metadata: Metadata = {
  alternates: { canonical: "/payment-terms" },
  title: "Payment Terms and Refund Policy",
  description: `Payment Terms and Refund Policy for Future Flip Multimedia. Last updated ${paymentTermsUpdated}.`,
};

export default function PaymentTermsPage() {
  return (
    <PolicyDocument
      title="Payment Terms and Refund Policy"
      description={`Last updated ${paymentTermsUpdated}.`}
      currentHref="/payment-terms"
      sections={paymentTermsSections}
    />
  );
}
