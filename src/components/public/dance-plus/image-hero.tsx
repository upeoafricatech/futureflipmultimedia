import type { ReactNode } from "react";
import { SplitHero } from "@/components/public/split-hero";

type ImageHeroProps = {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  /** Reserved for a future Lottie JSON path under /lotties. */
  lottieSrc?: string | null;
  actions?: ReactNode;
  tone?: "violet" | "gold";
  /** @deprecated Descriptive eyebrows are not used on public heroes. */
  eyebrow?: string;
};

export function ImageHero({
  title,
  description,
  imageSrc,
  imageAlt,
  actions,
}: ImageHeroProps) {
  return (
    <SplitHero
      title={title}
      description={description}
      imageSrc={imageSrc}
      imageAlt={imageAlt}
      actions={actions}
      mediaFit="contain-bottom"
      priority
    />
  );
}
