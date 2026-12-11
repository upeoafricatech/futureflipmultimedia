import type { Metadata } from "next";
import Link from "next/link";
import { RulesDraft } from "@/components/public/vote/rules-draft";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = {
  title: "Voting rules",
  description:
    "Draft voting rules, pending client approval. One free vote per Google account per round, with no change after you confirm.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/legal.jpg",
        alt: "Abstract navy background",
      },
    ],
  },
};

const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-paper/30 px-6 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export default function VotingRulesPage() {
  return (
    <>
      <PageHero
        eyebrow="Draft pending client approval"
        title="Voting rules"
        description="One free vote per Google account per round. After you confirm, the vote stays."
        imageSrc="/images/heroes/legal.jpg"
        imageAlt="Abstract navy background"
        priority
        actions={
          <Link href="/vote" className={secondaryLink}>
            Back to voting
          </Link>
        }
      />
      <RulesDraft />
    </>
  );
}
