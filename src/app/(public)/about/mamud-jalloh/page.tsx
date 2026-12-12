import type { Metadata } from "next";
import Link from "next/link";
import { MamudProfile } from "@/components/public/about/mamud-profile";
import { PageHero } from "@/components/public/page-hero";

const phoneDisplay = "+232 79 04 51 09";
const phoneHref = "tel:+23279045109";
const whatsappHref = "https://wa.me/23279045109";

export const metadata: Metadata = {
  title: "Mamud Jalloh",
  description:
    "Biography, experience, training, skills and languages of Mamud Jalloh, CEO and Creative Director of FutureFlip Multimedia. Contact via Blackhall Road, Freetown, or info@futureflipmultimedia.com.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/nav-atmosphere.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function MamudJallohPage() {
  return (
    <>
      <PageHero
        title="Mamud Jalloh"
        description="Broadcast Media Production Specialist · Digital Content Creator · Youth Media Trainer"
        imageSrc="/images/heroes/nav-atmosphere.jpg"
        imageAlt="Abstract navy graphic"
        priority
        actions={
          <>
            <a href={phoneHref} className={primaryLink}>
              Call {phoneDisplay}
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryLink}
            >
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/masterclass" className={secondaryLink}>
              The masterclass
            </Link>
          </>
        }
      />
      <MamudProfile />
    </>
  );
}
