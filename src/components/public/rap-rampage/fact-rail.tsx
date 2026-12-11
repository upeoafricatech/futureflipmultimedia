import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type Fact = {
  value: string;
  label?: string;
  accent?: boolean;
};

export function FactRail({
  facts,
  columns = 4,
}: {
  facts: readonly Fact[];
  columns?: 3 | 4;
}) {
  return (
    <Reveal>
      <dl
        className={cn(
          "grid border-b border-paper/10",
          columns === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4",
        )}
      >
        {facts.map((fact) => (
          <div
            key={fact.value}
            className="border-t border-paper/10 py-8 pr-4 md:py-10 md:pr-8"
          >
            {fact.label ? (
              <dt className="text-base text-muted">{fact.label}</dt>
            ) : null}
            <dd
              className={cn(
                "font-display text-4xl leading-none tracking-tight md:text-5xl",
                fact.label && "mt-3",
                fact.accent ? "text-mic-gold" : "text-paper",
              )}
            >
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
