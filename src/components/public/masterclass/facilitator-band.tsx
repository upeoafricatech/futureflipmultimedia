import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";

const profileLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export function FacilitatorBand() {
  return (
    <section
      id="facilitator"
      aria-labelledby="facilitator-heading"
      className="scroll-mt-28 bg-studio"
    >
      <div className="mx-auto grid max-w-[var(--content-max)] items-center gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[minmax(240px,360px)_minmax(0,1fr)] lg:gap-16">
        <Reveal>
          <MediaSlot
            alt="Mamud Jalloh at work. Photograph to come."
            className="aspect-[4/5] w-full"
            sizes="(min-width: 1024px) 360px, 100vw"
          >
            <span className="absolute bottom-4 left-4 text-sm text-paper">
              Mamud at work
            </span>
          </MediaSlot>
        </Reveal>

        <Reveal delay={0.08}>
          <h2
            id="facilitator-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            Mamud Jalloh
          </h2>
          <p className="mt-4 text-base text-paper">
            Broadcast Media Production Specialist · Digital Content Creator ·
            Youth Media Trainer
          </p>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            A broadcast and multimedia professional with over 15 years across
            television, radio and digital media in Sierra Leone, The Gambia and
            Senegal. He is CEO and Creative Director of FutureFlip Multimedia,
            the production house behind Rap Rampage and Dance Plus, and the lead
            trainer of this masterclass.
          </p>
          <div className="mt-8">
            <Link href="/about/mamud-jalloh" className={profileLink}>
              Read the full profile
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
