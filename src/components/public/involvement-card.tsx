import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ActionLink } from "./rap-rampage/action-link";
import { sectionTitleClass } from "@/lib/typography";

type CardLink = { href: string; label: string };

type InvolvementCardProps = {
  id: string;
  title: string;
  description: string;
  fullWidth?: boolean;
  artworkSrc?: string;
  primary: CardLink;
  secondary: CardLink;
};

export function InvolvementCard({
  id,
  title,
  description,
  fullWidth = false,
  artworkSrc = "/images/rap-rampage/partnership.png",
  primary,
  secondary,
}: InvolvementCardProps) {
  const headingId = id + "-heading";
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={
        fullWidth
          ? "relative isolate scroll-mt-28 overflow-hidden border-y border-paper/15 bg-studio"
          : "scroll-mt-28 px-4 pb-16 md:px-6 md:pb-24"
      }
    >
      <div
        className={cn(
          "mx-auto grid gap-4 sm:grid-cols-[1fr_18%_1fr] sm:items-center lg:grid-cols-[1fr_0.75fr_1fr] lg:gap-8",
          fullWidth
            ? "max-w-[var(--content-max)] px-4 py-12 md:px-6 md:py-16"
            : "relative isolate max-w-4xl overflow-hidden rounded-media border border-paper/15 bg-studio p-6 sm:p-8",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 bg-[radial-gradient(circle,color-mix(in_srgb,var(--dance-violet)_38%,transparent)_2.5px,transparent_3px)] bg-size-[16px_16px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
        />
        <div className="max-sm:text-center">
          <h2
            id={headingId}
            className={cn(sectionTitleClass, "text-balance md:max-lg:text-3xl")}
          >
            {title}
          </h2>
          <p className="mt-3 text-base text-muted">{description}</p>
        </div>
        <div className="pointer-events-none relative h-[clamp(8rem,38vw,11rem)] self-stretch sm:h-auto">
          <div className="absolute inset-0 sm:-inset-y-10 md:-inset-y-12">
            <Image
              src={artworkSrc}
              alt=""
              fill
              sizes="(min-width: 1280px) 306px, (min-width: 640px) 25vw, 60vw"
              className="object-contain"
            />
          </div>
        </div>
        <div className="grid gap-3 max-sm:mx-auto max-sm:w-full max-sm:max-w-sm sm:justify-self-end">
          <ActionLink
            href={primary.href}
            className="justify-between px-5 hover:bg-mic-gold/90 sm:max-md:px-3"
          >
            {primary.label}
            <ArrowRight aria-hidden className="size-4 shrink-0" />
          </ActionLink>
          <ActionLink
            href={secondary.href}
            variant="secondary"
            className="justify-between bg-studio px-5 sm:max-md:px-3"
          >
            {secondary.label}
            <ArrowRight aria-hidden className="size-4 shrink-0" />
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
