import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

const sections: readonly {
  heading: string;
  body: readonly string[];
}[] = [
  {
    heading: "How to vote",
    body: [
      "Choose a contestant in an open round and confirm your choice. You can continue without an email or use a member account. Confirmed votes cannot be moved.",
      "Voting requires an internet connection. Return to Guest orders in the same browser to see your history.",
    ],
  },
  {
    heading: "Free rounds",
    body: [
      "One free vote counts per member or guest browser in each round. Free votes count immediately. Browser access cannot establish one vote per person.",
    ],
  },
  {
    heading: "Paid rounds",
    body: [
      "The round shows the price of one vote. Each vote requires a separate payment. Once your vote counts, you can vote again while the round is open.",
      "A pending payment does not count as a vote. Check its status before paying again. Complete payment before voting closes.",
    ],
  },
  {
    heading: "Results",
    body: [
      "Return to the round to see results when the organiser publishes them.",
    ],
  },
];

export function RulesDraft() {
  return (
    <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
      <Reveal>
        <p className="max-w-3xl border-l-2 border-mic-gold pl-5 text-lg text-paper">
          Working draft. FutureFlip will replace this page after the wording is
          approved. It is not the final competition rule.
        </p>
      </Reveal>

      <div className="mt-12 max-w-3xl">
        {sections.map((section, index) => (
          <Reveal key={section.heading} delay={Math.min(index * 0.04, 0.16)}>
            <section
              aria-labelledby={sectionId(section.heading)}
              className="border-t border-paper/10 py-8"
            >
              <h2
                id={sectionId(section.heading)}
                className="text-3xl leading-none text-paper md:text-4xl"
              >
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4 text-lg text-muted">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-paper/10 pt-8">
          <Link
            href="/vote"
            className="inline-flex min-h-11 items-center text-base font-semibold text-paper hover:text-mic-gold"
          >
            Back to voting
          </Link>
          <Link
            href="/terms"
            className="inline-flex min-h-11 items-center text-base font-semibold text-paper hover:text-mic-gold"
          >
            Terms
          </Link>
        </p>
      </Reveal>
    </div>
  );
}

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
