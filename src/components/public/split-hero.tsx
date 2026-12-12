import Image from "next/image";
import type { ReactNode } from "react";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

type SplitHeroProps = {
  title: ReactNode;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  actions?: ReactNode;
  className?: string;
  priority?: boolean;
  /** contain for transparent collages; cover for photography. */
  mediaFit?: "contain" | "contain-bottom" | "cover";
  /** Optional slot under the hero (show tabs, etc.). */
  after?: ReactNode;
};

/**
 * Standard public hero: plum depth, title + copy left, unframed visual right.
 * No descriptive eyebrows. Medium title weight via pageTitleClass.
 */
export function SplitHero({
  title,
  description,
  imageSrc,
  imageAlt,
  actions,
  className,
  priority = false,
  mediaFit = "cover",
  after,
}: SplitHeroProps) {
  return (
    <>
      <section
        className={cn(
          "relative isolate overflow-hidden bg-pl-purple",
          className,
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_-10%,rgba(149,59,255,0.35),transparent_42%),radial-gradient(ellipse_at_92%_38%,rgba(255,140,0,0.28),transparent_38%),radial-gradient(ellipse_at_50%_120%,rgba(30,0,33,0.95),transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:repeating-linear-gradient(115deg,transparent_0_18px,rgba(255,255,255,0.035)_18px_19px),repeating-linear-gradient(-25deg,transparent_0_28px,rgba(255,255,255,0.025)_28px_29px)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-1/2 h-[120%] w-[55%] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,140,0,0.16),transparent_68%)] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-night"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 z-20 h-px bg-paper/20"
        />

        <div className="relative mx-auto grid w-full max-w-[var(--content-max)] grid-cols-1 items-center gap-7 px-4 py-12 md:gap-10 md:px-6 md:py-16 lg:min-h-[62vh] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
          <div className="relative z-10 max-w-xl lg:py-8">
            <h1 className={pageTitleClass}>{title}</h1>
            {description ? (
              <p className={cn("mt-5 max-w-md", bodyLeadClass)}>
                {description}
              </p>
            ) : null}
            {actions ? (
              <div className="mt-6 flex flex-wrap gap-3 md:mt-8">{actions}</div>
            ) : null}
          </div>

          <div
            className={cn(
              "relative -mx-4 flex items-center justify-center md:mx-0 lg:justify-end",
              mediaFit === "contain-bottom" && "-mb-12 self-end md:-mb-16",
            )}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute bottom-[6%] left-1/2 h-36 w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,140,0,0.45),rgba(255,140,0,0.08)_45%,transparent_72%)] blur-2xl"
            />
            {mediaFit !== "cover" ? (
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={1400}
                height={900}
                priority={priority}
                sizes="(min-width: 1024px) 52vw, 100vw"
                className={cn(
                  "relative h-auto w-full max-w-none object-contain object-center drop-shadow-[0_24px_70px_rgba(0,0,0,0.5)] lg:scale-[1.06]",
                  mediaFit === "contain-bottom" ? "lg:origin-bottom-right" : "lg:origin-right",
                )}
              />
            ) : (
              <div className="relative aspect-[4/3] w-full max-w-lg overflow-hidden sm:aspect-video lg:aspect-[4/5] lg:max-w-none lg:min-h-[28rem]">
                <Image
                  src={imageSrc}
                  alt={imageAlt}
                  fill
                  priority={priority}
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-pl-purple to-transparent md:w-24"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-night/80 to-transparent"
                />
              </div>
            )}
          </div>
        </div>
      </section>
      {after}
    </>
  );
}
