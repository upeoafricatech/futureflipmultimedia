import { Reveal } from "@/components/motion/reveal";

const facts = [
  {
    value: "4",
    label: "Seasons of Rap Rampage since 2022",
    valueClass:
      "font-display text-[5.5rem] leading-none text-paper md:text-[7.5rem]",
    width: "w-[15rem] md:w-[18rem]",
  },
  {
    value: "Le 100,000",
    label: "Rap Rampage prize",
    valueClass:
      "font-display text-[3.25rem] leading-[0.9] text-mic-gold md:text-[5.25rem]",
    width: "w-[18rem] md:w-[26rem]",
  },
  {
    value: "Le 30,000",
    label: "Dance Plus prize",
    valueClass:
      "font-display text-[3rem] leading-[0.9] text-dance-violet md:text-[4.25rem]",
    width: "w-[16rem] md:w-[20rem]",
  },
  {
    value: "To be announced",
    label: "Audience reach",
    valueClass:
      "max-w-[9ch] font-display text-[2.25rem] leading-[0.95] text-paper md:text-[3rem]",
    width: "w-[14rem]",
  },
] as const;

export function HomeFacts() {
  return (
    <section aria-labelledby="home-facts-title" className="bg-stage">
      <h2 id="home-facts-title" className="sr-only">
        Prizes, season and reach
      </h2>
      <div className="py-20 md:py-24">
        <dl className="flex items-end gap-x-12 overflow-x-auto px-4 pb-2 [scrollbar-color:rgba(245,184,46,0.55)_transparent] [scrollbar-width:thin] md:gap-x-16 md:px-6">
          {facts.map((fact, index) => (
            <Reveal
              key={fact.label}
              delay={index * 0.06}
              className={`flex shrink-0 flex-col justify-end ${fact.width}`}
            >
              <dt className="order-2 mt-4 text-base text-muted">{fact.label}</dt>
              <dd className={`order-1 ${fact.valueClass}`}>{fact.value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
