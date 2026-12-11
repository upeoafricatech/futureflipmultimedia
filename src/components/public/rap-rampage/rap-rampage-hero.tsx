import type { ReactNode } from "react";
import { PageHero } from "@/components/public/page-hero";
import { ShowNav } from "./show-nav";
import type { ShowNavId } from "./content";

type RapRampageHeroProps = {
  current: ShowNavId;
  title: string;
  eyebrow?: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  actions?: ReactNode;
};

export function RapRampageHero({
  current,
  title,
  eyebrow,
  description,
  imageSrc,
  imageAlt,
  actions,
}: RapRampageHeroProps) {
  return (
    <>
      <PageHero
        title={title}
        eyebrow={eyebrow}
        description={description}
        imageSrc={imageSrc}
        imageAlt={imageAlt}
        actions={actions}
        priority
      />
      <ShowNav current={current} />
    </>
  );
}
