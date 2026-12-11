import { MediaSlot } from "@/components/public/media-slot";
import type { DancePlusContestant } from "@/components/public/dance-plus/content";

const profileFields = [
  "Photo",
  "Stage name",
  "Short biography",
  "Performance video",
] as const;

export function ContestantBoard({
  contestants,
}: {
  contestants: readonly DancePlusContestant[];
}) {
  if (contestants.length === 0) {
    return (
      <div className="grid items-stretch gap-10 md:grid-cols-12">
        <MediaSlot
          src="/images/heroes/home.jpg"
          alt=""
          lottieSrc={null}
          sizes="(min-width: 768px) 40vw, 100vw"
          className="min-h-80 md:col-span-5"
        >
          <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-night via-night/80 to-transparent px-6 pt-16 pb-6 text-base text-paper">
            Photographs to be announced
          </p>
        </MediaSlot>
        <div className="md:col-span-7">
          <h2 className="text-5xl text-paper md:text-6xl">To be announced</h2>
          <p className="mt-5 max-w-xl text-base text-muted">
            No dancers or teams are published yet. A profile is shown here only
            when it is published and consent is recorded.
          </p>
          <h3 className="mt-10 text-2xl text-paper">
            What a profile will include
          </h3>
          <ul className="mt-4 border-y border-paper/10">
            {profileFields.map((field) => (
              <li
                key={field}
                className="flex min-h-12 items-center border-b border-paper/10 text-base text-paper last:border-b-0"
              >
                {field}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
      {contestants.map((contestant) => (
        <li key={contestant.slug}>
          <MediaSlot
            src={contestant.photoSrc}
            alt={contestant.photoAlt}
            lottieSrc={contestant.lottieSrc}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
            className="aspect-[4/5]"
          />
          <h2 className="mt-5 text-3xl text-paper">{contestant.stageName}</h2>
          <p className="mt-2 text-base text-muted">{contestant.bio}</p>
          {contestant.videoUrl ? (
            <a
              href={contestant.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center text-base font-semibold text-mic-gold"
            >
              Play performance
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
