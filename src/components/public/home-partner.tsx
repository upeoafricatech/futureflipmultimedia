import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

const goldButton =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

export function HomePartner() {
  return (
    <section
      id="partner"
      aria-labelledby="partner-title"
      className="scroll-mt-24 bg-studio"
    >
      <div className="mx-auto grid max-w-[var(--content-max)] items-start gap-10 px-4 py-24 md:px-6 md:py-28 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-7">
          <h2
            id="partner-title"
            className="text-[56px] leading-[0.86] text-paper md:text-[80px]"
          >
            Partner with us
          </h2>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.08}>
          <p className="max-w-sm text-[20px] leading-snug text-pretty text-muted">
            Rap Rampage, Dance Plus and the masterclass. Audience reach is to
            be announced.
          </p>
          <Link href="/partners" className={`${goldButton} mt-8`}>
            Partner with us
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
