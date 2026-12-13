import type { Metadata } from "next";
import { PolicyDocument } from "@/components/public/policy-document";
import {
  cookiePolicySections,
  cookiePolicyUpdated,
} from "@/content/cookie-policy";

export const metadata: Metadata = {
  alternates: { canonical: "/cookies" },
  title: "Cookie Policy",
  description: `Cookie Policy for Future Flip Multimedia. Last updated ${cookiePolicyUpdated}.`,
};

export default function CookiesPage() {
  return (
    <PolicyDocument
      title="Cookie Policy"
      description={`Last updated ${cookiePolicyUpdated}.`}
      currentHref="/cookies"
      sections={cookiePolicySections}
    />
  );
}
