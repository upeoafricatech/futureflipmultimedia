import type { Metadata } from "next";
import Link from "next/link";
import { ProgrammeList } from "@/components/public/about/programme-list";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";
import { PageHero } from "@/components/public/page-hero";

const phoneDisplay = "+232 79 04 51 09";
const phoneHref = "tel:+23279045109";
const whatsappHref = "https://wa.me/23279045109";

export const metadata: Metadata = {
  title: "About",
  description:
    "FutureFlip Multimedia in Freetown produces Rap Rampage and Dance Plus, and trains media makers. Blackhall Road, Freetown. support@futureflipmultimedia.com and info@futureflipmultimedia.com.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/home.jpg",
        alt: "FutureFlip Multimedia stage atmosphere",
      },
    ],
  },
};

const facts = [
  { label: "Rap Rampage launched", value: "2022" },
  { label: "Rap Rampage", value: "Season 4" },
  { label: "Rap Rampage prize", value: "Le 100,000" },
  { label: "Dance Plus prize", value: "Le 30,000" },
] as const;

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

const contactLink =
  "inline-flex min-h-11 items-center font-display text-3xl tracking-tight text-paper underline-offset-4 transition-colors hover:text-mic-gold hover:underline";

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Youth voices. Big stages. Real skills."
        description="We produce youth-focused entertainment and train the next generation of media makers."
        imageSrc="/images/heroes/home.jpg"
        imageAlt="FutureFlip Multimedia stage atmosphere"
        priority
        actions={
          <>
            <Link href="/about/mamud-jalloh" className={primaryLink}>
              Mamud Jalloh
            </Link>
            <Link href="/partners" className={secondaryLink}>
              Partner with us
            </Link>
          </>
        }
      />

      <section aria-labelledby="house-heading">
        <div className="mx-auto grid max-w-[var(--content-max)] items-end gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(240px,0.85fr)]">
          <Reveal>
            <h2
              id="house-heading"
              className="max-w-3xl text-4xl leading-none text-paper md:text-6xl"
            >
              The production house behind Rap Rampage and Dance Plus
            </h2>
            <p className="mt-6 max-w-2xl text-lg text-muted">
              FutureFlip Multimedia is based in Freetown, Sierra Leone. Mamud
              Jalloh is CEO and Creative Director, and the lead trainer of The
              Skills Advantage Masterclass.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <MediaSlot
              alt="FutureFlip Multimedia at work. Photograph to come."
              className="aspect-[4/5] w-full"
              sizes="(min-width: 1024px) 420px, 100vw"
            >
              <span className="absolute bottom-4 left-4 text-sm text-paper">
                Photograph to come
              </span>
            </MediaSlot>
          </Reveal>
        </div>
      </section>

      <ProgrammeList />

      <section
        aria-label="Show facts"
        className="border-y border-paper/10 bg-studio"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 md:px-6">
          <Reveal>
            <dl className="grid gap-x-10 gap-y-2 py-8 sm:grid-cols-2 xl:grid-cols-4">
              {facts.map((item) => (
                <div key={item.label} className="py-2">
                  <dt className="text-sm text-muted">{item.label}</dt>
                  <dd className="mt-1 font-display text-3xl tracking-tight text-paper md:text-4xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="reach-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-20">
          <Reveal>
            <h2
              id="reach-heading"
              className="text-4xl leading-none text-paper md:text-5xl"
            >
              Reach
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              Audience figures are to be announced, with the date they were
              counted. The shows air on Slik TV and Epic Radio and stream on
              YouTube, Facebook and TikTok.
            </p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="mamud-heading" className="bg-studio">
        <div className="mx-auto grid max-w-[var(--content-max)] items-center gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
          <Reveal>
            <MediaSlot
              alt="Mamud Jalloh. Photograph to come."
              className="aspect-[4/5] w-full"
              sizes="(min-width: 1024px) 320px, 100vw"
            >
              <span className="absolute bottom-4 left-4 text-sm text-paper">
                Photograph to come
              </span>
            </MediaSlot>
          </Reveal>
          <Reveal delay={0.08}>
            <h2
              id="mamud-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Mamud Jalloh
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              A broadcast and multimedia professional with over 15 years across
              television, radio and digital media in Sierra Leone, The Gambia
              and Senegal, and the lead trainer of the masterclass.
            </p>
            <div className="mt-8">
              <Link href="/about/mamud-jalloh" className={primaryLink}>
                Read the full profile
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-label="Contact details">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 className="text-4xl leading-none text-paper md:text-6xl">
              Contact
            </h2>
            <dl className="mt-8 grid gap-x-10 gap-y-2 border-y border-paper/10 py-8 sm:grid-cols-2">
              <div className="py-2">
                <dt className="text-sm text-muted">Phone</dt>
                <dd className="mt-1">
                  <a href={phoneHref} className={contactLink}>
                    {phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="py-2">
                <dt className="text-sm text-muted">WhatsApp</dt>
                <dd className="mt-1">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={contactLink}
                  >
                    {phoneDisplay}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div className="py-2">
                <dt className="text-sm text-muted">Email</dt>
                <dd className="mt-1 space-y-1 text-lg tracking-tight text-paper">
                  <a
                    href="mailto:info@futureflipmultimedia.com"
                    className="block hover:text-mic-gold"
                  >
                    info@futureflipmultimedia.com
                  </a>
                  <a
                    href="mailto:support@futureflipmultimedia.com"
                    className="block hover:text-mic-gold"
                  >
                    support@futureflipmultimedia.com
                  </a>
                </dd>
              </div>
              <div className="py-2">
                <dt className="text-sm text-muted">Address</dt>
                <dd className="mt-1 text-lg tracking-tight text-paper">
                  Blackhall Road, Freetown, Sierra Leone
                </dd>
              </div>
            </dl>
            <div className="mt-8">
              <Link href="/contact" className={secondaryLink}>
                Go to the contact page
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
