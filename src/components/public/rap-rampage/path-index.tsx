import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

type PathItem = {
  href: string;
  index: string;
  title: string;
  body: string;
};

export function PathIndex({ items }: { items: readonly PathItem[] }) {
  return (
    <ol className="mt-12 border-b border-paper/10">
      {items.map((item, index) => (
        <li key={item.href} className="border-t border-paper/10">
          <Reveal delay={Math.min(index * 0.05, 0.16)}>
            <Link
              href={item.href}
              className="group grid min-h-24 grid-cols-[auto_1fr_auto] items-center gap-4 py-7 md:gap-8"
            >
              <span className="font-display text-2xl leading-none text-mic-gold md:text-3xl">
                {item.index}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-4xl leading-none tracking-tight text-paper transition-colors group-hover:text-mic-gold md:text-5xl">
                  {item.title}
                </span>
                <span className="mt-2 block max-w-xl text-base text-muted">
                  {item.body}
                </span>
              </span>
              <span
                aria-hidden
                className="font-display text-3xl text-paper transition-transform duration-300 group-hover:translate-x-1 group-hover:text-mic-gold"
              >
                →
              </span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
