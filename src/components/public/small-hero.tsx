import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { HeroDotWave } from "@/components/public/hero-dot-wave";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

type SmallHeroProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  /** When false, the title is in place immediately. */
  animate?: boolean;
};

function HeroCopy({
  title,
  description,
  actions,
}: Pick<SmallHeroProps, "title" | "description" | "actions">) {
  return (
    <>
      <h1 className={cn("max-w-3xl", pageTitleClass)}>{title}</h1>
      {description ? (
        <p className={cn("mt-5 max-w-xl", bodyLeadClass)}>{description}</p>
      ) : null}
      {actions ? <div className="mt-8">{actions}</div> : null}
    </>
  );
}

/** Short plum hero used on contact and the footer legal pages. */
export function SmallHero({
  title,
  description,
  actions,
  className,
  animate = true,
}: SmallHeroProps) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_12%_0%,rgba(149,59,255,0.18),transparent_55%)]"
      />
      <HeroDotWave />
      <div
        className={cn(
          "relative mx-auto max-w-[var(--content-max)] px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16",
          className,
        )}
      >
        {animate ? (
          <Reveal y={36}>
            <HeroCopy title={title} description={description} actions={actions} />
          </Reveal>
        ) : (
          <HeroCopy title={title} description={description} actions={actions} />
        )}
      </div>
    </section>
  );
}
