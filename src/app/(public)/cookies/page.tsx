import type { Metadata } from "next";
import { LegalDocument } from "@/components/public/legal-document";

export const metadata: Metadata = {
  title: "Privacy and cookies",
  description:
    "Working draft, pending client approval, on cookies and similar technologies used by FutureFlip Multimedia.",
};

export default function CookiesPage() {
  return (
    <LegalDocument
      currentHref="/cookies"
      title="Privacy and cookies"
      description="A working draft on cookies, sign-in sessions and analytics that are not chosen yet."
      lede="A session cookie is what keeps you signed in. This draft says what that cookie is for, and what we have not decided about analytics."
      sections={[
        {
          heading: "Essential cookies",
          body: [
            "Essential cookies keep a secure Google sign-in session and protect member and admin routes.",
            "They are required for voting, class registration and the member area. If a browser blocks them, sign-in can fail.",
            "Some social apps open links in their own browser, and that browser can block Google sign-in. When that happens, the site asks you to open the page in Chrome or Safari.",
          ],
        },
        {
          heading: "Analytics and notifications",
          body: [
            "Advertising cookies are not part of this draft.",
            "Privacy-friendly analytics may be added at launch for watch taps, votes, registration and installs. Whether that uses a cookie is to be announced.",
            "If notifications are added later, they start only after you tap a notify control. Visiting the site does not turn them on.",
          ],
        },
        {
          heading: "Your control",
          body: [
            "You can clear cookies in your browser at any time. Clearing them signs you out.",
            "Blocking essential cookies may prevent sign-in and voting.",
            "The wider information notice is on the privacy page. Final cookie wording is pending client approval.",
          ],
        },
      ]}
    />
  );
}
