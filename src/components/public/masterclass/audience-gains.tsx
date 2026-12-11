import { Reveal } from "@/components/motion/reveal";

const audiences = [
  "Aspiring content creators",
  "Journalists and media students",
  "Business owners and brand builders",
  "Social media managers",
  "Anyone who wants to turn an interest in media into a practical skill",
] as const;

const gains = [
  "Practical skills you can use straight away",
  "Hands-on experience with real equipment and tools",
  "The confidence to produce and broadcast your own content",
] as const;

export function AudienceGains() {
  return (
    <section aria-labelledby="audience-heading" className="bg-studio">
      <div className="mx-auto grid max-w-[var(--content-max)] gap-16 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <h2
            id="audience-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            Who is this for
          </h2>
          <ul className="mt-8 border-b border-paper/10">
            {audiences.map((item) => (
              <li
                key={item}
                className="border-t border-paper/10 py-4 text-lg text-paper"
              >
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="text-4xl leading-none text-paper md:text-6xl">
            What you will gain
          </h2>
          <ol className="mt-8 border-b border-paper/10">
            {gains.map((item, index) => (
              <li
                key={item}
                className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-4 border-t border-paper/10 py-4"
              >
                <span className="font-display text-2xl text-mic-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg text-paper">{item}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
