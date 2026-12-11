import type { ReactNode } from "react";
import { MediaSlot } from "@/components/public/media-slot";
import { cn } from "@/lib/utils";

type ImageHeroProps = {
  eyebrow?: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  /** Reserved for a future Lottie JSON path under /lotties. */
  lottieSrc?: string | null;
  actions?: ReactNode;
  tone?: "violet" | "gold";
};

const wash = {
  violet:
    "bg-[radial-gradient(circle_at_top_right,rgba(167,139,250,0.34),transparent_46%)]",
  gold: "bg-[radial-gradient(circle_at_top_right,rgba(245,184,46,0.2),transparent_46%)]",
} as const;

const eyebrowTone = {
  violet: "text-dance-violet",
  gold: "text-mic-gold",
} as const;

export function ImageHero({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  lottieSrc = null,
  actions,
  tone = "violet",
}: ImageHeroProps) {
  return (
    <section>
      <MediaSlot
        src={imageSrc}
        alt={imageAlt}
        lottieSrc={lottieSrc}
        priority
        sizes="100vw"
        className="flex min-h-[70vh] items-end rounded-none"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/20"
        />
        <div
          aria-hidden
          className={cn("pointer-events-none absolute inset-0", wash[tone])}
        />
        <div className="relative z-10 mx-auto w-full max-w-[var(--content-max)] px-4 pt-28 pb-16 md:px-6 md:pb-20">
          {eyebrow ? (
            <p className={cn("mb-3 text-sm font-medium", eyebrowTone[tone])}>
              {eyebrow}
            </p>
          ) : null}
          <h1 className="max-w-4xl text-5xl leading-none text-paper md:text-7xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{description}</p>
          {actions ? (
            <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
          ) : null}
        </div>
      </MediaSlot>
    </section>
  );
}
