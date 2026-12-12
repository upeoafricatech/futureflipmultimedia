import type { LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

type IconCard = {
  title: string;
  body?: string;
  Icon: LucideIcon;
};

export function IconCards({
  items,
  columns = 3,
}: {
  items: readonly IconCard[];
  columns?: 2 | 3;
}) {
  return (
    <ul
      className={`mt-8 grid gap-4 ${columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
    >
      {items.map((item, index) => (
        <li key={item.title}>
          <Reveal className="h-full" delay={Math.min(index * 0.06, 0.16)}>
            <article className="relative h-full overflow-hidden rounded-[20px] border border-paper/10 bg-[linear-gradient(165deg,rgba(255,255,255,0.06),transparent_42%),#2c0833] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-mic-gold/15 text-mic-gold shadow-[inset_0_0_0_1px_rgba(245,184,46,0.25)]">
                <item.Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-2xl font-medium leading-snug tracking-tight text-paper">
                {item.title}
              </h3>
              {item.body ? (
                <p className="mt-3 text-base leading-relaxed text-muted">
                  {item.body}
                </p>
              ) : null}
            </article>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
