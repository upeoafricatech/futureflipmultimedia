import type { ComponentType, SVGProps } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import {
  AudiomackIcon,
  FacebookIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import type { WatchItem } from "./content";

type BrandIcon = ComponentType<SVGProps<SVGSVGElement>>;

const platformIcons: Record<string, BrandIcon> = {
  YouTube: YouTubeIcon,
  Facebook: FacebookIcon,
  TikTok: TikTokIcon,
  Audiomack: AudiomackIcon,
};

export function LinkIndex({ items }: { items: readonly WatchItem[] }) {
  return (
    <ul className="mt-12 border-b border-paper/10">
      {items.map((item, index) => {
        const key = item.href ?? item.title;
        const Icon = item.platform
          ? platformIcons[item.platform]
          : undefined;
        const body = (
          <>
            <span className="flex min-w-0 items-start gap-4">
              {Icon ? (
                <Icon
                  className="mt-1 size-6 shrink-0 text-mic-gold transition-transform duration-200 group-hover:scale-110"
                  aria-hidden
                />
              ) : null}
              <span className="min-w-0">
                {item.platform ? (
                  <span className="block text-base text-muted">
                    {item.platform}
                  </span>
                ) : null}
                <span className="mt-1 block text-2xl font-medium leading-snug tracking-tight text-paper transition-colors group-hover:text-mic-gold md:text-3xl">
                  {item.title}
                </span>
                {item.note ? (
                  <span className="mt-2 block text-base text-muted">
                    {item.note}
                  </span>
                ) : null}
              </span>
            </span>
            {item.href && item.cta ? (
              <span className="inline-flex shrink-0 items-center gap-2 text-base font-medium whitespace-nowrap text-mic-gold">
                {item.cta}
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            ) : null}
          </>
        );

        return (
          <li key={key} className="border-t border-paper/10">
            <Reveal delay={Math.min(index * 0.04, 0.16)}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-16 flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                >
                  {body}
                </a>
              ) : (
                <div className="flex min-h-16 flex-col justify-center gap-2 py-6">
                  {body}
                </div>
              )}
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
