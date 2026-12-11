import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ContestantBoard } from "@/components/public/dance-plus/contestant-board";
import {
  heroImage,
  publishedContestants,
} from "@/components/public/dance-plus/content";
import { ImageHero } from "@/components/public/dance-plus/image-hero";

export const metadata: Metadata = {
  title: "Dance Plus contestants",
  description:
    "Dancers and teams on Dance Plus. Profiles appear when they are published and consent is recorded.",
  openGraph: {
    images: [{ url: heroImage.src, alt: heroImage.alt }],
  },
};

const goldLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const lineLink =
  "inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-dance-violet hover:text-dance-violet";

export default function DancePlusContestantsPage() {
  return (
    <>
      <ImageHero
        title="Dance Plus contestants"
        description="Dancers and teams. A profile is published only with consent."
        imageSrc={heroImage.src}
        imageAlt={heroImage.alt}
        actions={
          <>
            <Link href="/dance-plus" className={goldLink}>
              Back to Dance Plus
            </Link>
            <Link href="/watch" className={lineLink}>
              Watch the show
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <ContestantBoard contestants={publishedContestants} />
        </Reveal>
        <Reveal className="mt-12" delay={0.08}>
          <div className="flex flex-col gap-6 border-t border-paper/10 pt-10 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-4xl text-paper">Follow the season.</h2>
              <p className="mt-3 max-w-xl text-base text-muted">
                Audition news, profiles and performance videos will be announced
                on the show pages. Nothing is listed here until then.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className={goldLink}>
                Get in touch
              </Link>
              <Link href="/dance-plus" className={lineLink}>
                Read the plan
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
