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
  align?: "start" | "center";
  /** Hairline under the hero, before the next section. */
  divider?: boolean;
  /** When false, the title is in place immediately. */
  animate?: boolean;
};

function HeroCopy({
  title,
  description,
  actions,
  align = "start",
}: Pick<SmallHeroProps, "title" | "description" | "actions" | "align">) {
  const centered = align === "center";
  return (
    <div className={cn(centered && "mx-auto text-center")}>
      <h1 className={cn(centered ? "mx-auto max-w-4xl" : "max-w-3xl", pageTitleClass)}>
        {title}
      </h1>
      {description ? (
        <p
          className={cn(
            "mt-5",
            centered ? "mx-auto max-w-2xl" : "max-w-xl",
            bodyLeadClass,
          )}
        >
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className={cn("mt-8", centered && "flex justify-center")}>{actions}</div>
      ) : null}
    </div>
  );
}

/** Short plum hero used on contact and the footer legal pages. */
export function SmallHero({
  title,
  description,
  actions,
  className,
  align = "start",
  divider = false,
  animate = true,
}: SmallHeroProps) {
  const copy = (
    <HeroCopy
      title={title}
      description={description}
      actions={actions}
      align={align}
    />
  );

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-[28rem]",
          align === "center"
            ? "bg-[radial-gradient(ellipse_at_50%_0%,rgba(149,59,255,0.2),transparent_58%)]"
            : "bg-[radial-gradient(ellipse_at_12%_0%,rgba(149,59,255,0.18),transparent_55%)]",
        )}
      />
      <HeroDotWave />
      <div
        className={cn(
          "relative mx-auto max-w-[var(--content-max)] px-4 pt-16 md:px-6 md:pt-20",
          divider ? "pb-16 md:pb-20" : "pb-12 md:pb-16",
          className,
        )}
      >
        {animate ? <Reveal y={36}>{copy}</Reveal> : copy}
      </div>
      {divider ? (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="h-10 bg-gradient-to-b from-transparent to-black/30" />
          <div className="h-px bg-gradient-to-r from-transparent via-mic-gold to-transparent" />
        </div>
      ) : null}
    </section>
  );
}
