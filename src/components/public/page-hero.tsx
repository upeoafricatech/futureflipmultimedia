import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  actions?: ReactNode;
  className?: string;
  priority?: boolean;
};

export function PageHero({
  title,
  eyebrow,
  description,
  imageSrc,
  imageAlt,
  actions,
  className,
  priority = false,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate flex min-h-[70vh] items-end overflow-hidden",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority={priority}
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-night/25" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,184,46,0.18),transparent_45%)]" />

      <div className="relative z-10 mx-auto w-full max-w-[var(--content-max)] px-4 pb-16 pt-28 md:px-6 md:pb-20">
        {eyebrow ? (
          <p className="mb-3 text-sm font-medium text-mic-gold">{eyebrow}</p>
        ) : null}
        <h1 className="max-w-4xl text-5xl leading-none text-paper md:text-7xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-5 max-w-2xl text-lg text-muted">{description}</p>
        ) : null}
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}
