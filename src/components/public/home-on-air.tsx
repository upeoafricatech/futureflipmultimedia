import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";

export type HomeOnAirMode = "live" | "voting" | "registration" | "next";

export type HomeOnAirProps = {
  mode?: HomeOnAirMode;
  title: string;
  detail: string;
  href: string;
  cta: string;
};

const regionLabel: Record<HomeOnAirMode, string> = {
  live: "On air",
  voting: "Voting open",
  registration: "Registration open",
  next: "Current show",
};

/**
 * Signature strip at the top of home.
 * Swap these props from `site_settings` when that query exists so the
 * strip can change without a redeploy. Red is only for mode "live".
 */
export function HomeOnAir({
  mode = "next",
  title,
  detail,
  href,
  cta,
}: HomeOnAirProps) {
  const live = mode === "live";

  return (
    <section aria-label={regionLabel[mode]} className="bg-stage text-paper">
      <div className="mx-auto flex max-w-[var(--content-max)] items-center justify-between gap-2 px-4 py-1 md:px-6">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          {!live && (
            <Radio aria-hidden className="size-5 shrink-0 text-dance-violet" />
          )}
          {live ? (
            <span className="mt-0.5 inline-flex min-h-8 shrink-0 items-center gap-2 rounded-full bg-on-air px-3 text-sm font-semibold text-white">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70 motion-reduce:animate-none" />
                <span className="relative h-2 w-2 rounded-full bg-white" />
              </span>
              Live
            </span>
          ) : null}
          <div className="flex min-w-0 items-center gap-5">
            <p className="text-sm font-medium text-paper sm:text-base">
              {title}
            </p>
            <p className="hidden border-l border-paper/25 pl-5 text-sm text-muted lg:block">
              {detail}
            </p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-mic-gold hover:underline"
        >
          {cta} <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
