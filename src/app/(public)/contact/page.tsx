import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ContactDetails } from "@/components/public/contact-details";
import { ContactForm } from "@/components/public/contact-form";
import { ContactMap } from "@/components/public/contact-map";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Call or WhatsApp FutureFlip Multimedia on +232 79 04 51 09. The studio is on Blackhall Road, Freetown, Sierra Leone. Email is to be announced.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/contact.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

export default function ContactPage() {
  return (
    <section className="relative isolate overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] bg-[radial-gradient(ellipse_at_18%_0%,rgba(245,184,46,0.16),transparent_52%)]"
      />

      <div className="relative mx-auto grid max-w-[1440px] gap-y-14 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-x-16 lg:gap-y-0 lg:py-14">
        <div className="lg:col-start-2 lg:row-start-1 lg:pt-4">
          <Reveal>
            <h1 className="text-6xl leading-[0.9] text-paper md:text-8xl">
              Contact
            </h1>
            <p className="mt-5 max-w-md text-lg text-paper">
              The studio is on Blackhall Road in Freetown. Call, WhatsApp, or
              send a message.
            </p>
            <div className="mt-8">
              <ContactDetails />
            </div>
          </Reveal>
        </div>

        <div className="lg:sticky lg:top-[5.25rem] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Reveal>
            <ContactMap />
          </Reveal>
        </div>

        <div className="border-t border-paper/10 pt-12 lg:col-start-2 lg:mt-16 lg:border-paper/10 lg:pt-12">
          <Reveal delay={0.06}>
            <h2 className="text-4xl leading-none text-paper md:text-5xl">
              Send a message
            </h2>
            <div className="mt-8">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
