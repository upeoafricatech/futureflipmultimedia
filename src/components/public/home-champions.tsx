import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Timeline } from "@/components/public/timeline";

const textLink =
  "inline-flex min-h-11 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

const champions = [
  {
    id: "ray-boy-blu",
    meta: "Season 1",
    title: "Ray Boy Blu",
    body: "First Rap Rampage champion.",
  },
  {
    id: "korvayah",
    meta: "Season 2",
    title: "Korvayah",
    body: "Second Rap Rampage champion.",
  },
  {
    id: "spiff-apiff",
    meta: "Season 3",
    title: "Spiff Apiff",
    body: "Third Rap Rampage champion.",
  },
] as const;

export function HomeChampions() {
  return (
    <section
      id="champions"
      aria-labelledby="champions-title"
      className="scroll-mt-24"
    >
      <div className="mx-auto grid max-w-[var(--content-max)] gap-14 px-4 py-24 md:px-6 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <Reveal>
            <h2
              id="champions-title"
              className="text-[40px] leading-[0.9] text-paper md:text-[56px]"
            >
              Rap Rampage champions
            </h2>
            <p className="mt-4 max-w-xs text-lg leading-snug text-muted">
              Season 4 has no champion yet.
            </p>
            <Link href="/rap-rampage/champions" className={`${textLink} mt-3`}>
              Meet the champions
            </Link>
          </Reveal>
        </div>
        <div className="lg:col-span-8 lg:pt-4">
          <Timeline items={[...champions]} />
        </div>
      </div>
    </section>
  );
}
