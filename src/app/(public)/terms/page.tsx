import type { Metadata } from "next";
import { PolicyDocument } from "@/components/public/policy-document";
import { termsSections, termsUpdated } from "@/content/terms";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms and Conditions",
  description: `Terms and Conditions for Future Flip Multimedia. Last updated ${termsUpdated}.`,
};

export default function TermsPage() {
  return (
    <PolicyDocument
      title="Terms and Conditions"
      description={`Last updated ${termsUpdated}.`}
      currentHref="/terms"
      sections={termsSections}
    />
  );
}
