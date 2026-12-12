import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { ContactDetails } from "@/components/public/contact-details";
import { ContactEnquiry } from "@/components/public/contact-enquiry";
import { ContactMap } from "@/components/public/contact-map";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with FutureFlip Multimedia in Freetown. Choose the contact option that works for you. We are here for shows, classes, partners and support.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/contact.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{
    reason?: string | string[];
    topic?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const initialTopic = firstParam(params.reason) ?? firstParam(params.topic);

  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_12%_0%,rgba(149,59,255,0.18),transparent_55%)]"
      />

      <section className="relative">
        <div className="mx-auto max-w-[var(--content-max)] px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16">
          <Reveal y={36}>
            <h1 className={cn("max-w-3xl", pageTitleClass)}>Contact</h1>
            <p className={cn("mt-5 max-w-xl", bodyLeadClass)}>
              Pick the contact option that fits you below and reach out to our
              team. We are glad to help, and we are here 24/7.
            </p>
          </Reveal>

          <Reveal y={28} delay={0.08} className="mt-10 md:mt-12">
            <ContactDetails />
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="reasons-heading"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-20">
          <Reveal y={40}>
            <ContactEnquiry
              key={initialTopic ?? "none"}
              initialTopic={initialTopic}
            />
          </Reveal>
        </div>
      </section>

      <section
        aria-label="Studio map"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-20">
          <Reveal
            y={56}
            scale={0.96}
            amount={0.25}
            className="overflow-hidden rounded-2xl"
          >
            <ContactMap />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
