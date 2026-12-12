import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";
import { PageHero } from "@/components/public/page-hero";

const phoneDisplay = "+232 79 04 51 09";
const phoneHref = "tel:+23279045109";
const whatsappHref = "https://wa.me/23279045109";

export const metadata: Metadata = {
  title: "Partner with us",
  description:
    "Sponsors support Rap Rampage, Dance Plus and The Skills Advantage Masterclass. Reach figures are to be announced. Send a partner enquiry on the contact page.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/contact.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

const supports = [
  {
    title: "Rap Rampage",
    copy: "A rap competition that empowers young people through music and fights drug abuse. It airs as a one-hour show twice a week on Slik TV and Epic Radio in Freetown, and streams on YouTube, Facebook and TikTok. Prize Le 100,000.",
  },
  {
    title: "Dance Plus",
    copy: "A dance reality competition to discover, develop and showcase dance talent across Sierra Leone, building to Awards Night in February. It is broadcast on Slik TV Channel 37 and Epic Radio 99.3 FM. Prize Le 30,000.",
  },
  {
    title: "The Skills Advantage Masterclass",
    copy: "Hands-on training in camera, photography, editing, live streaming, broadcast set-up and AI tools, led by Mamud Jalloh. Date, venue and fee are to be announced.",
  },
] as const;

const channels = [
  "Slik TV, including Channel 37 for Dance Plus",
  "Epic Radio 99.3 FM",
  "YouTube",
  "Facebook",
  "TikTok",
  "Audiomack",
] as const;

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function PartnersPage() {
  return (
    <>
      <PageHero
        title="Partner with us"
        description="Media and promotional opportunities around the shows and the training. Reach figures are to be announced."
        imageSrc="/images/heroes/contact.jpg"
        imageAlt="Abstract navy graphic"
        priority
        actions={
          <>
            <Link href="/contact" className={primaryLink}>
              Start a partner enquiry
            </Link>
            <a href={phoneHref} className={secondaryLink}>
              Call {phoneDisplay}
            </a>
          </>
        }
      />

      <section aria-labelledby="support-heading">
        <div className="mx-auto grid max-w-[var(--content-max)] items-start gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(220px,320px)]">
          <Reveal>
            <h2
              id="support-heading"
              className="max-w-3xl text-4xl leading-none text-paper md:text-6xl"
            >
              What sponsors support
            </h2>
            <p className="mt-6 max-w-2xl text-lg text-paper">
              Partnerships create media and promotional opportunities for
              participants and partners.
            </p>
            <ol className="mt-10 border-b border-paper/10">
              {supports.map((item, index) => (
                <li
                  key={item.title}
                  className="grid gap-3 border-t border-paper/10 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span className="font-display text-3xl leading-none text-mic-gold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-3xl leading-none text-paper md:text-4xl">
                      {item.title}
                    </span>
                    <span className="mt-3 block max-w-2xl text-base text-muted">
                      {item.copy}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-2xl text-base text-muted">
              Sponsor packages and rates are to be announced.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <MediaSlot
              alt="FutureFlip stage. Photograph to come."
              className="aspect-[3/4] w-full"
              sizes="(min-width: 1024px) 320px, 100vw"
            >
              <span className="absolute bottom-4 left-4 text-sm text-paper">
                Photograph to come
              </span>
            </MediaSlot>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="reach-heading"
        className="border-t border-paper/10 bg-studio"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="reach-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Channels and reach
            </h2>
            <dl className="mt-8 grid gap-8 border-b border-paper/10 pb-8 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Reach</dt>
                <dd className="mt-2 font-display text-4xl leading-none text-paper md:text-5xl">
                  To be announced
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">As of</dt>
                <dd className="mt-2 font-display text-4xl leading-none text-paper md:text-5xl">
                  To be announced
                </dd>
              </div>
            </dl>
            <p className="mt-6 max-w-2xl text-base text-muted">
              Reach and the as-of date are to be announced for every channel
              below. Counts will appear with the date they were taken.
            </p>
            <ul className="mt-8 border-b border-paper/10">
              {channels.map((channel) => (
                <li
                  key={channel}
                  className="border-t border-paper/10 py-4 font-display text-3xl text-paper md:text-4xl"
                >
                  {channel}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="enquiry-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="enquiry-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Partner enquiry
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              Send it on the contact page. Choose Partnership. Phone, WhatsApp
              and email are open. The studio is on Blackhall Road, Freetown.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact?reason=Partnership" className={primaryLink}>
                Start a partner enquiry
              </Link>
              <a href={phoneHref} className={secondaryLink}>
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
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
