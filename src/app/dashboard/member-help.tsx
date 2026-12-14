import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  GraduationCap,
  Headphones,
  Mail,
  ShieldCheck,
  Ticket,
  Vote,
  Bell,
} from "lucide-react";

const topics = [
  {
    icon: Ticket,
    question: "Where can I check my ticket payment?",
    answer:
      "Open My payments and search for the event. Expand a confirmed payment to download its receipt. Your entry ticket stays in My tickets. If the payment is missing, contact support with the event name and payment reference.",
    href: "/dashboard/tickets",
    label: "View my tickets",
  },
  {
    icon: Vote,
    question: "Has my vote been counted?",
    answer:
      "Find the round in My votes. A payment under review is still being checked. If your reference was rejected, open the round to see the next steps.",
    href: "/dashboard/votes",
    label: "Check my votes",
  },
  {
    icon: GraduationCap,
    question: "How do I join a masterclass?",
    answer:
      "Open Masterclasses to check your registration and session time. Select your class to find the available joining instructions and learning materials.",
    href: "/dashboard/classes",
    label: "Open masterclasses",
  },
  {
    icon: Bookmark,
    question: "How do I save or remove a video?",
    answer:
      "Choose Add to library in Watch. In My library, select a video to play it or use the bin icon to remove it from your list.",
    href: "/dashboard/library",
    label: "Open my library",
  },
  {
    icon: Bell,
    question: "Why is an event unread again?",
    answer:
      "When an event changes, its update appears as unread again. Mark it as read after checking the new details. You can manage email updates separately in Preferences.",
    href: "/dashboard/profile?tab=preferences",
    label: "Email preferences",
  },
  {
    icon: ShieldCheck,
    question: "How do I change my password or sign out a device?",
    answer:
      "Open Account to change your password or check active sessions. Revoke any session you don’t recognise.",
    href: "/dashboard/profile?tab=account",
    label: "Account settings",
  },
];
const support = "support@futureflipmultimedia.com";
export function MemberHelp() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Help</h1>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0 rounded-media border border-line bg-paper px-5 sm:px-7">
          <h2 className="pt-6 pb-4 text-xl font-semibold">How can we help?</h2>
          {topics.map(({ icon: Icon, question, answer, href, label }) => (
            <details key={href} className="group border-t border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-4 font-medium group-open:text-brand-700 hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                <Icon size={20} className="shrink-0 text-brand-700" />
                <span className="flex-1">{question}</span>
                <ChevronDown
                  size={18}
                  className="shrink-0 group-open:rotate-180"
                />
              </summary>
              <div className="pb-4 sm:pl-8">
                <p className="max-w-prose leading-relaxed text-body">
                  {answer}
                </p>
                <Link
                  className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-700 hover:underline"
                  href={href}
                >
                  {label}
                  <ArrowRight size={17} />
                </Link>
              </div>
            </details>
          ))}
        </section>
        <aside className="rounded-media bg-linear-to-br from-studio to-stage p-6 text-paper">
          <Headphones className="mb-5 text-mic-gold" size={32} />
          <h2 className="text-xl font-semibold">Still need help?</h2>
          <p className="mt-2 text-sm leading-relaxed text-paper/85">
            Tell us what happened and include the event, round or class name.
            Keep passwords and verification codes private.
          </p>
          <a
            href={"mailto:" + support}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-mic-gold px-5 text-sm font-semibold text-stage hover:bg-paper"
          >
            <Mail size={17} />
            Email support
          </a>
          <p className="mt-3 text-sm wrap-anywhere">{support}</p>
          <a
            href="/contact"
            className="mt-5 flex min-h-11 items-center justify-between border-t border-paper/20 pt-3 text-sm font-semibold hover:underline"
          >
            Other ways to contact us
            <ArrowUpRight size={17} />
          </a>
        </aside>
      </div>
    </div>
  );
}
