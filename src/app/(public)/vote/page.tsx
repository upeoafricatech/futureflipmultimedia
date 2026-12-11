import type { Metadata } from "next";
import Link from "next/link";
import { VoteShell } from "@/components/public/vote/vote-shell";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = {
  title: "Vote",
  description:
    "No voting round is open. When one opens, sign in and confirm one free vote per Google account. You cannot change it.",
  openGraph: {
    images: [
      {
        url: "/images/heroes/nav-atmosphere.jpg",
        alt: "Abstract navy graphic",
      },
    ],
  },
};

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

export default function VotePage() {
  return (
    <>
      <PageHero
        title="Vote for your rapper"
        description="Back your favourite Rap Rampage MC. When a round opens, sign in with Google and confirm one vote. You cannot change it."
        imageSrc="/images/heroes/nav-atmosphere.jpg"
        imageAlt="Abstract navy graphic"
        priority
        actions={
          <Link href="/vote/rules" className={primaryLink}>
            Read the voting rules
          </Link>
        }
      />
      <VoteShell />
    </>
  );
}
