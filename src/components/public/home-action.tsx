import Link from "next/link";
import { MediaSlot } from "@/components/public/media-slot";

const textLink =
  "inline-flex min-h-11 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

export function HomeAction() {
  return (
    <>
      <section aria-labelledby="action-title">
        {/* Reserved for /lotties/rap-in-action.json. Cypher photos replace src. */}
        <MediaSlot
          src="/images/heroes/home.jpg"
          alt=""
          lottieSrc={null}
          sizes="100vw"
          className="aspect-[21/9] min-h-[16rem] w-full rounded-none md:min-h-[24rem]"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-night/70 via-night/15 to-transparent" />
        </MediaSlot>
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 px-4 py-8 md:flex-row md:items-end md:justify-between md:px-6 md:py-10">
          <div>
            <h2
              id="action-title"
              className="text-[40px] leading-[0.9] text-paper md:text-[56px]"
            >
              Rap Rampage in action
            </h2>
            <p className="mt-3 max-w-md text-lg leading-snug text-muted">
              From the cypher battles to the crowd. Photographs are still to
              come.
            </p>
          </div>
          <Link href="/rap-rampage#in-action" className={textLink}>
            See the gallery
          </Link>
        </div>
      </section>

      <section aria-labelledby="vote-title" className="bg-mic-gold text-night">
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between md:px-6 md:py-8">
          <h2
            id="vote-title"
            className="max-w-xl text-[32px] leading-[0.9] text-night md:text-[44px]"
          >
            Who should win your vote?
          </h2>
          <Link
            href="/vote"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-night px-6 text-base font-semibold text-paper transition-colors hover:bg-stage"
          >
            Go to voting
          </Link>
        </div>
      </section>
    </>
  );
}
