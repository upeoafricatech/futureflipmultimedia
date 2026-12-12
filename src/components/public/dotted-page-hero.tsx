import { Reveal } from "@/components/motion/reveal";
import { HeroDotWave } from "@/components/public/hero-dot-wave";
import { bodyLeadClass, pageTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export function DottedPageHero({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_12%_0%,color-mix(in_srgb,var(--dance-violet)_18%,transparent),transparent_55%)]"
      />
      <section className="relative overflow-hidden">
        <HeroDotWave />
        <div className="relative mx-auto max-w-[var(--content-max)] px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16">
          <Reveal y={36}>
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-16 lg:gap-24">
              <h1 className={cn("shrink-0", pageTitleClass)}>{title}</h1>
              <p className={cn("max-w-md md:text-right", bodyLeadClass)}>
                {description}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
