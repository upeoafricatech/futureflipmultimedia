import { Reveal } from "@/components/motion/reveal";

type EditorialItem = {
  title: string;
  body?: string;
};

export function EditorialIndex({ items }: { items: readonly EditorialItem[] }) {
  return (
    <ol className="mt-12 border-b border-paper/10">
      {items.map((item, index) => (
        <li key={item.title} className="border-t border-paper/10">
          <Reveal delay={Math.min(index * 0.06, 0.2)}>
            <div className="grid gap-4 py-8 md:grid-cols-12 md:gap-8 md:py-12">
              <p className="font-display text-4xl leading-none tracking-tight text-mic-gold md:col-span-2 md:text-5xl">
                {String(index + 1).padStart(2, "0")}
              </p>
              <div className="md:col-span-9">
                <h3 className="text-3xl leading-none text-paper md:text-5xl">
                  {item.title}
                </h3>
                {item.body ? (
                  <p className="mt-4 max-w-2xl text-lg text-muted">
                    {item.body}
                  </p>
                ) : null}
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
