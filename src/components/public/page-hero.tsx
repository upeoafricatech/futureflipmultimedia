import type { ReactNode } from "react";
import { SplitHero } from "@/components/public/split-hero";

type PageHeroProps = {
  title: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  actions?: ReactNode;
  className?: string;
  priority?: boolean;
  /** @deprecated Descriptive eyebrows are not used on public heroes. */
  eyebrow?: string;
};

/**
 * Standard public page hero. Uses the shared split layout.
 */
export function PageHero({
  title,
  description,
  imageSrc,
  imageAlt,
  actions,
  className,
  priority = false,
}: PageHeroProps) {
  return (
    <SplitHero
      title={title}
      description={description}
      imageSrc={imageSrc}
      imageAlt={imageAlt}
      actions={actions}
      className={className}
      priority={priority}
    />
  );
}
