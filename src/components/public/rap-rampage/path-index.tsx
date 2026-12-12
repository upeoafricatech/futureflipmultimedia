import { Reveal } from "@/components/motion/reveal";
import type { ShowNavId } from "./content";

type PathItem = {
  id: ShowNavId;
  index: string;
  title: string;
  body: string;
};

export function PathIndex({
  items,
  onSelect,
}: {
  items: readonly PathItem[];
  onSelect: (id: ShowNavId) => void;
}) {
  return (
    <ol className="mt-12 border-b border-paper/10">
      {items.map((item, index) => (
        <li key={item.id} className="border-t border-paper/10">
          <Reveal delay={Math.min(index * 0.05, 0.16)}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              className="group grid min-h-24 w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-7 text-left md:gap-8"
            >
              <span className="text-2xl font-medium leading-none text-mic-gold md:text-3xl">
                {item.index}
              </span>
              <span className="min-w-0">
                <span className="block text-3xl font-medium leading-snug tracking-tight text-paper transition-colors group-hover:text-mic-gold md:text-4xl">
                  {item.title}
                </span>
                <span className="mt-2 block max-w-xl text-base text-muted">
                  {item.body}
                </span>
              </span>
              <span
                aria-hidden
                className="text-3xl font-medium text-paper transition-transform duration-300 group-hover:translate-x-1 group-hover:text-mic-gold"
              >
                →
              </span>
            </button>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
