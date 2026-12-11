import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

const sections: readonly {
  heading: string;
  body: readonly string[];
  conflict?: boolean;
}[] = [
  {
    heading: "When a vote counts",
    body: [
      "Voting is free. You sign in with Google, choose one contestant, and confirm. Browsing this site does not need an account.",
      "No voting round is open. The names on the vote page are a preview of Rap Rampage champions and Rap Rampage ARMY finalists. The organiser can update that list for the current season. Pressing Vote does not record anything until a round is open and you confirm.",
      "Voting needs a connection. A vote is not stored on your phone to send later.",
    ],
  },
  {
    heading: "One vote, then it stays",
    body: [
      "You get one vote per Google account for each round. You return to the same choice after sign-in, then confirm.",
      "After you confirm, the vote stays with that contestant. A second attempt shows “You have already voted in this round”.",
      "After a confirmed vote you see a success message and a share button.",
    ],
  },
  {
    heading: "Changing a vote is still to confirm",
    conflict: true,
    body: [
      "An earlier page draft said you can change your vote: pressing Vote on another rapper moves it, any time while voting is open.",
      "This draft follows the product rule: one vote per Google account per round, and you cannot change it after you confirm.",
      "FutureFlip must confirm which rule is final before a round opens. Until then, the vote page uses the product rule and does not offer a way to move a vote.",
    ],
  },
  {
    heading: "Public results are still to confirm",
    conflict: true,
    body: [
      "An earlier page draft said results update live for everyone viewing the page, with a vote count and a percentage.",
      "The product rules give visitors no access to vote records. A signed-in member can read their own vote. Staff can read totals.",
      "Public counts stay off the vote page until FutureFlip confirms them. The page shows “No open round” instead of a zero tally.",
    ],
  },
  {
    heading: "Accounts",
    body: [
      "One Google account per person cannot be guaranteed.",
      "Staff may suspend an account that abuses voting, and may review unusual spikes in time and contestant.",
      "Rate limits, and a bot check if abuse appears, can be added later. They are not a promise that one person holds only one account.",
    ],
  },
  {
    heading: "What this draft leaves open",
    body: [
      "FutureFlip approves this wording before launch. Competition wording may still need a local adviser.",
      "This page does not set a fee. The working rule is that voting is free.",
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
              {section.conflict ? (
                <p className="mt-3 text-sm font-medium text-mic-gold">
                  Source conflict, pending confirmation
                </p>
              ) : null}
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
