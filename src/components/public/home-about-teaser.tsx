import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

const textLink =
  "inline-flex min-h-11 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

/** Home teases About. The full profile lives on /about/mamud-jalloh. */
export function HomeAboutTeaser() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="about-tease-title">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(42rem,80%)] bg-[radial-gradient(circle_at_left,rgba(167,139,250,0.16),transparent_68%)]"
      />
      <div className="relative mx-auto max-w-[var(--content-max)] px-4 py-20 md:px-6 md:py-28">
        <Reveal>
          <h2
            id="about-tease-title"
            className="max-w-[14ch] text-[44px] leading-[0.9] text-paper md:text-[68px]"
          >
            Built in Freetown for youth stages and real skills.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-snug text-muted">
            Company story and Mamud Jalloh&apos;s full profile live on About.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            <Link href="/about" className={textLink}>
              About FutureFlip
            </Link>
            <Link href="/about/mamud-jalloh" className={textLink}>
              Mamud Jalloh
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
