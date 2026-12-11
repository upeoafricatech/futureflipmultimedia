import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { NewsletterOptIn } from "@/components/public/newsletter-optin";

const details = [
  { label: "Date", value: "To be announced" },
  { label: "Time", value: "To be announced" },
  { label: "Venue", value: "To be announced" },
  { label: "Duration", value: "To be announced" },
  { label: "Fee", value: "To be announced" },
  { label: "Seats", value: "Limited spaces" },
] as const;

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

export function EventDetails() {
  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      className="scroll-mt-28"
    >
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2
            id="details-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            Event details
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Date, time, venue, duration and fee are to be announced. Seats are
            limited.
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <dl className="mt-10 border-b border-paper/10">
            {details.map((item) => (
              <div
                key={item.label}
                className="grid gap-1 border-t border-paper/10 py-6 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline sm:gap-8"
              >
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd className="font-display text-4xl leading-none tracking-tight text-paper md:text-5xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-base text-muted">
            The registration closing date is to be announced.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function RegisterBand() {
  return (
    <section
      id="register"
      aria-labelledby="register-heading"
      className="scroll-mt-28 border-t border-paper/10"
    >
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2
            id="register-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            Registration
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            No class is open for booking. Ask on the contact page, and choose
            Masterclass. You can also leave an email.
          </p>
          <div className="mt-8">
            <Link href="/contact" className={primaryLink}>
              Tell me when registration opens
            </Link>
          </div>
          <NewsletterOptIn
            id="masterclass-notify"
            className="mt-12"
            title="Leave an email"
            description="Hear when registration opens."
            submitLabel="Notify me"
          />
        </Reveal>
      </div>
    </section>
  );
}
