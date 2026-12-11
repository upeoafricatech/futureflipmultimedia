import { Reveal } from "@/components/motion/reveal";

type Row = {
  title: string;
  body: string;
};

export function DefinitionRows({ items }: { items: readonly Row[] }) {
  return (
    <Reveal>
      <dl className="mt-12 grid border-b border-paper/10 md:grid-cols-2 md:gap-x-16">
        {items.map((item) => (
          <div key={item.title} className="border-t border-paper/10 py-8">
            <dt>
              <h3 className="text-3xl leading-none text-paper md:text-4xl">
                {item.title}
              </h3>
            </dt>
            <dd className="mt-3 max-w-md text-base text-muted">{item.body}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
