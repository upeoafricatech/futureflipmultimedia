import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

const programmes = [
  {
    href: "/rap-rampage",
    kicker: "Since 2022",
    title: "Rap Rampage",
    copy: "A rap competition that empowers young people through music and fights drug abuse. It airs twice a week on Slik TV and Epic Radio and streams live online.",
    action: "See the show",
  },
  {
    href: "/dance-plus",
    kicker: "2026 / 2027",
    title: "Dance Plus",
    copy: "A dance reality competition to discover, develop and showcase dance talent across Sierra Leone, building to Awards Night in February.",
    action: "See the show",
  },
  {
    href: "/masterclass",
    kicker: "Mamud Jalloh",
    title: "The Skills Advantage Masterclass",
    copy: "Hands-on training in camera, photography, editing, live streaming, broadcast set-up and AI tools, led by Mamud Jalloh.",
    action: "Learn more",
  },
] as const;

export function ProgrammeList() {
  return (
    <section aria-labelledby="programmes-heading">
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2
            id="programmes-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            Rap Rampage, Dance Plus, and the masterclass
          </h2>
        </Reveal>
        <ol className="mt-10 border-b border-paper/10">
          {programmes.map((item, index) => (
            <li key={item.href} className="border-t border-paper/10">
              <Reveal delay={index * 0.06}>
                <Link
                  href={item.href}
                  className="group grid gap-4 py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-end md:gap-10 md:py-10"
                >
                  <span className="text-sm font-medium text-mic-gold">
                    {item.kicker}
                  </span>
                  <span>
                    <span className="block text-4xl leading-none text-paper transition-colors group-hover:text-mic-gold md:text-6xl">
                      {item.title}
                    </span>
                    <span className="mt-3 block max-w-2xl text-base text-muted">
                      {item.copy}
                    </span>
                  </span>
                  <span className="inline-flex min-h-11 items-center text-base font-semibold text-paper">
                    {item.action}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
