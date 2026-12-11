import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import type { WatchItem } from "./content";

export function LinkIndex({ items }: { items: readonly WatchItem[] }) {
  return (
    <ul className="mt-12 border-b border-paper/10">
      {items.map((item, index) => {
        const key = item.href ?? item.title;
        const body = (
          <>
            <span className="min-w-0">
              {item.platform ? (
                <span className="block text-base text-muted">
                  {item.platform}
                </span>
              ) : null}
              <span className="mt-1 block font-display text-3xl leading-none tracking-tight text-paper transition-colors group-hover:text-mic-gold md:text-4xl">
                {item.title}
              </span>
              {item.note ? (
                <span className="mt-2 block text-base text-muted">
                  {item.note}
                </span>
              ) : null}
            </span>
            {item.href && item.cta ? (
              <span className="inline-flex shrink-0 items-center gap-2 text-base font-semibold whitespace-nowrap text-mic-gold">
                {item.cta}
                <ArrowUpRight className="size-4" aria-hidden />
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
