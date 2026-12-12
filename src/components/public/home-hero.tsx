import Link from "next/link";
import { MediaSlot } from "@/components/public/media-slot";
import { pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="relative">
      {/* Reserved for /lotties/home-hero.json when Lottie lands. */}
      <MediaSlot
        src="/images/heroes/home.jpg"
        alt=""
        lottieSrc={null}
        priority
        sizes="100vw"
        className="flex min-h-[78svh] flex-col rounded-none lg:min-h-[calc(100svh-8.5rem)] lg:justify-end"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-night/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_80%,rgba(245,184,46,0.18),transparent_42%)]" />

        <div className="relative z-10 mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col justify-end px-4 pb-16 pt-24 md:px-6 md:pb-20 lg:pb-24">
          <p className="text-2xl font-medium tracking-tight text-paper md:text-3xl">
            FutureFlip
          </p>
          <h1
            id="home-title"
            className={cn("mt-5 max-w-4xl", pageTitleClass)}
          >
            Youth voices.
            <span className="block">Big stages.</span>
            <span className="block">Real skills.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-paper/90 md:text-xl">
            Youth entertainment, media production and training from Freetown,
            Sierra Leone.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/#shows"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-pill)] bg-paper px-7 text-base font-semibold text-pl-purple transition-opacity hover:opacity-95"
            >
              Explore the shows
            </Link>
            <Link
              href="/watch"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-pill)] border border-paper/35 px-7 text-base font-semibold text-paper transition-colors hover:border-paper/70"
            >
              Watch
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">
            Voting and masterclass seats are inside once you know the shows.
          </p>
        </div>
      </MediaSlot>
    </section>
  );
}
