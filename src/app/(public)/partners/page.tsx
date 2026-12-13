import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { WhatsAppIcon } from "@/components/icons/brands";
import { ContactForm } from "@/components/public/contact-form";
import { DottedPageHero } from "@/components/public/dotted-page-hero";
import { PartnerLogos } from "@/components/public/partners/partner-logos";
import {
  addressLines,
  infoEmail,
  infoMailto,
  phoneDisplay,
  phoneHref,
  whatsappHref,
} from "@/components/public/contact-details";
import { bodyLeadClass, sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/partners" },
  title: "Partners",
  description:
    "Partner with FutureFlip Multimedia to bring youth entertainment, media, and training across Sierra Leone. Together, we connect stories to audiences via TV, radio, and community outreach.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/contact.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

export default function PartnersPage() {
  return (
    <div className="relative isolate overflow-x-clip">
      <DottedPageHero
        title="Partners"
        description="Partner with FutureFlip Multimedia to bring youth entertainment, media, and training across Sierra Leone. Together, we connect stories to audiences via TV, radio, and community outreach."
      />

      <section
        aria-labelledby="partners-heading"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-20">
          <Reveal>
            <h2
              id="partners-heading"
              className={cn("max-w-xl", sectionTitleClass)}
            >
              On air, and on the ground
            </h2>
            <p className={cn("mt-5 max-w-2xl", bodyLeadClass)}>
              Real impact takes real backing. Over the years, broadcast partners
              like Slik TV and Epic Radio 99.3 FM have brought Rap Rampage into
              homes across the country, while Orange Money has powered our work
              directly on the ground. Together, they have helped FutureFlip
              Multimedia give young people in Sierra Leone a stage to be seen
              and heard.
            </p>
          </Reveal>
          <PartnerLogos />
        </div>
      </section>

      <section
        aria-labelledby="enquiry-heading"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto grid max-w-[var(--content-max)] gap-12 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal>
            <h2 id="enquiry-heading" className={sectionTitleClass}>
              Looking to partner with us?
            </h2>
            <p className={cn("mt-4 max-w-md", bodyLeadClass)}>
              Get in touch with us via the details below, or fill the form.
            </p>
            <ul className="mt-8 space-y-5">
              <li>
                <a
                  href={infoMailto}
                  className="inline-flex items-center gap-3 text-lg font-medium text-paper hover:text-mic-gold"
                >
                  <Mail aria-hidden className="size-5 shrink-0 text-muted" />
                  {infoEmail}
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-3 text-lg font-medium text-paper hover:text-mic-gold"
                >
                  <Phone aria-hidden className="size-5 shrink-0 text-muted" />
                  {phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 text-lg font-medium text-paper hover:text-mic-gold"
                >
                  <WhatsAppIcon className="size-5" />
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-base text-muted">
                <MapPin aria-hidden className="mt-0.5 size-5 shrink-0" />
                <span>{addressLines.join(", ")}</span>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-2xl bg-pl-purple/40 p-6 ring-1 ring-paper/10 md:p-8">
              <h2 className="text-xl font-medium tracking-tight text-paper md:text-2xl">
                Partnership form
              </h2>
              <div className="mt-6">
                <ContactForm topic="Partnership" allowChange={false} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
