import type { Metadata } from "next";
import { privacySections, privacyUpdated } from "@/content/privacy-policy";
import { PolicyDocument } from "@/components/public/policy-document";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy",
  description: `Privacy Policy for Future Flip Multimedia. Last updated ${privacyUpdated}.`,
};

export default function PrivacyPage() {
  return (
    <PolicyDocument
      title="Privacy Policy"
      description={`Last updated ${privacyUpdated}.`}
      currentHref="/privacy"
      sections={privacySections}
    />
  );
}
