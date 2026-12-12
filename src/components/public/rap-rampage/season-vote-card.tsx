import Image from "next/image";
import { VoteStrip } from "./vote-strip";

type SeasonVoteCardProps = {
  season: string;
  title: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
  /** The vote band appears only while a round is actually open. */
  votingOpen?: boolean;
};

/** Sample of how an open voting round sits on a season card. */
export function SeasonVoteCard({
  season,
  title,
  body,
  imageSrc,
  imageAlt,
  votingOpen = false,
}: SeasonVoteCardProps) {
  return (
    <article className="relative overflow-hidden rounded-[22px] border border-paper/12 bg-[linear-gradient(145deg,#4a0a56_0%,#37003c_42%,#1e0021_100%)] shadow-[0_28px_70px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,140,0,0.28),transparent_68%)]"
      />
      <div className="relative grid gap-0 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="flex flex-col justify-center px-6 py-8 md:px-8 md:py-10">
          <p className="text-sm font-medium text-mic-gold">{season}</p>
          <h3 className="mt-3 max-w-md text-3xl font-medium leading-tight tracking-tight text-paper md:text-4xl">
            {title}
          </h3>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {body}
          </p>
        </div>
        <div className="relative min-h-52 md:min-h-full">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(min-width: 768px) 36vw, 100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#37003c] via-[#37003c]/20 to-transparent"
          />
        </div>
      </div>
      {votingOpen ? (
        <VoteStrip
          title="Voting is open"
          detail="Season 4 is live. Pick your rapper and lock in your vote."
          action="Vote now"
        />
      ) : null}
    </article>
  );
}
