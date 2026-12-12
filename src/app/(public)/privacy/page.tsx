import type { Metadata } from "next";
import { LegalDocument } from "@/components/public/legal-document";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Working draft, pending client approval, of how FutureFlip Multimedia handles personal information.",
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      currentHref="/privacy"
      title="Privacy"
      description="A working draft of how this platform handles personal information."
      lede="These notes follow the information this platform is being built to handle: Google sign-in, votes, class registration, live classes and messages you send. They are a draft, not the finished privacy notice."
      sections={[
        {
          heading: "Who we are",
          body: [
            "FutureFlip Multimedia operates this Progressive Web App for shows, voting, training and company information from Freetown, Sierra Leone.",
            "Studio address: Blackhall Road, Freetown, Sierra Leone. Privacy and support contact: support@futureflipmultimedia.com. General enquiries: info@futureflipmultimedia.com.",
          ],
        },
        {
          heading: "What we collect",
          body: [
            "Signing in with Google gives us the account identifiers needed to authenticate you and keep a session.",
            "The member profile is planned to hold your name, phone number, district, age group and notification choices.",
            "The first class registration asks for full name, phone or WhatsApp number, district and age group. Voting asks for nothing extra. The vote is stored against the Google account and the contestant you chose.",
            "The contact form asks for a name, a phone or email, a topic and a message. Partner enquiries are collected through a form as well.",
            "Live classes may record attendance and class chat. Stream keys stay on the server and are not shown to students.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "We use this information to run sign-in, voting, registration, live classes and replies to enquiries.",
            "In the member area you can read your own votes, registration and payment status. Staff can review when a vote was cast, and which contestant it was for, when they look for unusual activity.",
            "Privacy-friendly counts of watch taps, votes, registration started and completed, and app installs may be added at launch. The tool is to be announced.",
          ],
        },
        {
          heading: "Young people",
          body: [
            "The shows serve young people. A contestant under 18 needs recorded parent or guardian consent before publication.",
            "We do not publish a minor’s phone, school or address.",
            "The client must still set a minimum account age and a rule for under-18 class registration. This draft does not state those rules, because they are not decided.",
          ],
        },
        {
          heading: "Who else sees it",
          body: [
            "Google handles sign-in. A streaming provider handles live class video. The first payment step is manual confirmation by FutureFlip staff. A later checkout provider is planned and is not in use on this draft.",
            "This draft does not authorise selling personal information, and it does not name extra organisations we would share data with. Any such list has to be approved before launch.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "The member profile is planned to include a way to delete your account and the data tied to it. Treat that control as not available until it appears in the product.",
            "A dedicated address for privacy requests is to be announced.",
            "Session and analytics notes sit on the privacy and cookies page.",
          ],
        },
        {
          heading: "Still waiting on approval",
          body: [
            "A local adviser must review this text, and the competition terms, before launch.",
            "Still open: the privacy contact, how long we keep information, the minimum account age, under-18 registration, the analytics tool, and the deletion request path.",
            "Until those are approved, do not read this page as a promise of a particular retention period or legal basis.",
          ],
        },
      ]}
    />
  );
}
