import Link from "next/link";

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
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div className="flex min-w-0 items-start gap-3">
          {live ? (
            <span className="mt-0.5 inline-flex min-h-8 shrink-0 items-center gap-2 rounded-full bg-on-air px-3 text-sm font-semibold text-white">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70 motion-reduce:animate-none" />
                <span className="relative h-2 w-2 rounded-full bg-white" />
              </span>
              Live
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="text-base font-semibold text-paper">{title}</p>
            <p className="text-base text-muted">{detail}</p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-[var(--radius-control)] bg-mic-gold px-5 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a] sm:self-center"
        >
          {cta}
        </Link>
      </div>
    </section>
  );
}
