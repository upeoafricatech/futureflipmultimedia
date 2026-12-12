import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { Radio, Tv } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Marquee } from "@/components/public/marquee";
import {
  AudiomackIcon,
  FacebookIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

type BrandIcon = ComponentType<SVGProps<SVGSVGElement>>;

const channels: {
  label: string;
  href?: string;
  Icon: BrandIcon;
}[] = [
  { label: "Slik TV", Icon: Tv },
  { label: "Epic Radio 99.3 FM", Icon: Radio },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
    Icon: YouTubeIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/rampagesl",
    Icon: FacebookIcon,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@rap_rampage",
    Icon: TikTokIcon,
  },
  {
    label: "Audiomack",
    href: "https://audiomack.com/raprampagearmy",
    Icon: AudiomackIcon,
  },
];

const textLink =
  "inline-flex min-h-11 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

export function HomeWatch() {
  return (
    <section id="watch" aria-labelledby="watch-title" className="scroll-mt-24">
      <Marquee speedSeconds={32}>
        {channels.map((channel) => (
          <span
            key={`tick-${channel.label}`}
            className="inline-flex items-center gap-3 font-display text-2xl text-paper/80"
          >
            <channel.Icon className="h-5 w-5 text-mic-gold" />
            {channel.label}
            <span className="text-mic-gold" aria-hidden>
              ·
            </span>
          </span>
        ))}
      </Marquee>

      <div className="mx-auto max-w-[var(--content-max)] px-4 py-14 md:px-6 md:py-20">
        <Reveal>
          <h2 id="watch-title" className={cn("max-w-3xl", sectionTitleClass)}>
            Slik TV. Epic Radio. YouTube.
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-snug text-muted">
            Broadcast on Slik TV and Epic Radio. Streamed on YouTube, Facebook
            and TikTok.
          </p>
        </Reveal>

        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-8">
          {channels.map((channel) => {
            const inner = (
              <>
                <channel.Icon aria-hidden className="size-5 shrink-0 text-mic-gold" />
                <span className="text-base font-medium leading-snug sm:text-lg">
                  {channel.label}
                </span>
              </>
            );

            return (
              <li key={channel.label} className="min-w-0">
                {channel.href ? (
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative inline-flex min-h-11 items-center gap-2 text-paper transition-colors hover:text-mic-gold"
                  >
                    {inner}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <div className="inline-flex min-h-11 items-center gap-2 text-paper">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <Reveal delay={0.08}>
          <Link href="/watch" className={`${textLink} mt-8`}>
            Open watch
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
