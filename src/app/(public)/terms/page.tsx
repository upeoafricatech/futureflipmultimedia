import type { Metadata } from "next";
import { LegalDocument } from "@/components/public/legal-document";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Working draft, pending client approval, of the terms for the FutureFlip Multimedia platform.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      currentHref="/terms"
      title="Terms"
      description="A working draft of the rules for this website, voting and training."
      lede="Public pages are open without an account. Voting, class registration and live classes ask you to sign in with Google. What you may and may not do with that account is not finished until the client approves it."
      sections={[
        {
          heading: "Using the platform",
          body: [
            "You can browse shows, news and company pages without signing in.",
            "Voting, masterclass registration and live class attendance require a Google account.",
            "Voting, registration and class chat need a connection. A vote is not stored on your phone to send later.",
          ],
        },
        {
          heading: "Accounts",
          body: [
            "You are responsible for what happens on your Google account while you are signed in here.",
            "Staff may suspend an account that abuses voting, chat or registration.",
            "The product cannot promise one account per person. The voting rules will say so once the client confirms them.",
          ],
        },
        {
          heading: "Voting and classes",
          body: [
            "The working rule is one free vote per Google account per round, with no change after you confirm. The client must confirm that rule before it is treated as final. A second attempt in the same round is refused.",
            "Class dates, venues and fees show as “To be announced” until FutureFlip publishes them. How a paid seat is confirmed is described on the payment terms page.",
            "Competition wording still needs a local adviser before it can be treated as final.",
          ],
        },
        {
          heading: "What you see published",
          body: [
            "Contestant and champion profiles are published only with the consent the client requires.",
            "Where a fact is missing, the site says “To be announced” rather than guessing.",
            "A chat message or a typed payment reference does not change results, fees or access.",
          ],
        },
        {
          heading: "What this draft leaves open",
          body: [
            "Governing law, liability limits and intellectual-property wording are not written here. They need the client and a local adviser.",
            "This page does not set fees, refunds or a privacy contact. Those stay on the payment terms and privacy drafts until they are approved.",
          ],
        },
      ]}
    />
  );
}
