import { Reveal } from "@/components/motion/reveal";

type Person = {
  name: string;
  meta: string;
};

export function NameIndex({ people }: { people: readonly Person[] }) {
  return (
    <ul className="mt-12 border-b border-paper/10">
      {people.map((person) => (
        <li key={person.name} className="border-t border-paper/10">
          <Reveal>
            <div className="grid gap-2 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-9">
              <h3 className="text-4xl leading-none text-paper md:col-span-7 md:text-6xl">
                {person.name}
              </h3>
              <p className="text-base text-muted md:col-span-5">
                {person.meta}
              </p>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
