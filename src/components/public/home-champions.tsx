import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { champions } from "@/components/public/rap-rampage/content";
import { Timeline } from "@/components/public/timeline";
import { announcedWinner } from "@/lib/rap-rampage-round";

const textLink =
  "inline-flex min-h-11 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

function firstSentence(text: string) {
  const end = text.indexOf(". ");
  return end === -1 ? text : text.slice(0, end + 1);
}

export function HomeChampions() {
  const winner = announcedWinner();
  const items = [
    ...champions.map((champion) => ({
      id: champion.id,
      meta: champion.season.replace(" champion", ""),
      title: champion.name,
      body: firstSentence(champion.bio),
    })),
    ...(winner
      ? [
          {
            id: winner.id,
            meta: "Season 4",
            title: winner.name,
            body: firstSentence(winner.bio),
          },
        ]
      : []),
  ];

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
              {winner
                ? `${winner.name} is the Season 4 champion.`
                : "Season 4 has no champion yet."}
            </p>
            <Link href="/rap-rampage#seasons" className={`${textLink} mt-3`}>
              Meet the champions
            </Link>
          </Reveal>
        </div>
        <div className="lg:col-span-8 lg:pt-4">
          <Timeline items={items} />
        </div>
      </div>
    </section>
  );
}
