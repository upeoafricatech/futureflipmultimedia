import type { Metadata } from "next";
import Link from "next/link";
import { Mic2, ScrollText } from "lucide-react";
import { SplitHero } from "@/components/public/split-hero";
import { VoteShell } from "@/components/public/vote/vote-shell";

export const metadata: Metadata = {
  title: "Vote",
  description:
    "Back your favourite Rap Rampage MC. Most rounds are free. Some rounds ask for a small contribution by mobile money.",
  openGraph: {
    images: [
      {
        url: "/images/rap-rampage/hero-collage.png",
        alt: "Rap Rampage artists on stage",
      },
    ],
  },
};

const primary =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-mic-gold px-6 text-base font-medium text-night shadow-[0_8px_24px_rgba(245,184,46,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#ffc94a] hover:shadow-[0_14px_32px_rgba(245,184,46,0.32)]";

const secondary =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-paper/35 px-6 text-base font-medium text-paper transition duration-200 hover:-translate-y-0.5 hover:border-paper hover:bg-paper/10";

const heroIcon =
  "size-4 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-px";

export default function VotePage() {
  return (
    <>
      <SplitHero
        title="Vote for your rapper"
        description="Back your favourite Rap Rampage MC. One vote per person, and you can change it any time while voting is open."
        imageSrc="/images/rap-rampage/hero-collage.png"
        imageAlt="Rap Rampage artists on stage"
        mediaFit="contain"
        priority
        actions={
          <>
            <Link href="#candidates" className={primary}>
              <Mic2 className={heroIcon} aria-hidden />
              See the rappers
            </Link>
            <Link href="/vote/rules" className={secondary}>
              <ScrollText className={heroIcon} aria-hidden />
              Voting rules
            </Link>
          </>
        }
      />
      <VoteShell />
    </>
  );
}
