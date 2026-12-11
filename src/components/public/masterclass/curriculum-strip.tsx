import {
  Aperture,
  Camera,
  Clapperboard,
  Mic,
  Radio,
  Sparkles,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";

const modules: readonly {
  title: string;
  body: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Camera basics",
    body: "How a camera works, including settings, framing and composition.",
    icon: Camera,
  },
  {
    title: "Photography",
    body: "Lighting, composition and storytelling through images that stand out.",
    icon: Aperture,
  },
  {
    title: "Content creation",
    body: "Plan, structure and produce content that connects with an audience.",
    icon: Mic,
  },
  {
    title: "Audio and video editing",
    body: "Cut, polish and finish high-quality audio and video projects.",
    icon: Clapperboard,
  },
  {
    title: "Live streaming",
    body: "Go live smoothly and engage your audience in real time.",
    icon: Radio,
  },
  {
    title: "Broadcast set-up",
    body: "The equipment, connections and workflow of a professional broadcast.",
    icon: Tv,
  },
  {
    title: "AI-powered tools",
    body: "Modern AI tools that speed up production, editing and creative work.",
    icon: Sparkles,
  },
];

export function CurriculumStrip() {
  return (
    <section
      id="modules"
      aria-labelledby="modules-heading"
      className="scroll-mt-28 border-t border-paper/10"
    >
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
        <Reveal>
          <h2
            id="modules-heading"
            className="text-4xl leading-none text-paper md:text-6xl"
          >
            What you will learn
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Seven modules, from the first shot to the live stream.
          </p>
        </Reveal>

        <ol className="mt-12 border-b border-paper/10">
          {modules.map((module, index) => {
            const Icon = module.icon;
            const number = String(index + 1).padStart(2, "0");
            return (
              <li key={module.title} className="border-t border-paper/10">
                <Reveal delay={Math.min(index * 0.05, 0.25)}>
                  <div className="grid gap-6 py-8 md:grid-cols-[4.5rem_minmax(0,1fr)_minmax(200px,280px)] md:items-center md:gap-10 md:py-10">
                    <p className="font-display text-5xl leading-none text-mic-gold">
                      {number}
                    </p>
                    <div>
                      <h3 className="flex items-center gap-3 text-3xl leading-none text-paper md:text-4xl">
                        <Icon
                          aria-hidden
                          className="size-5 shrink-0 text-mic-gold"
                        />
                        {module.title}
                      </h3>
                      <p className="mt-3 max-w-xl text-base text-muted">
                        {module.body}
                      </p>
                    </div>
                    <MediaSlot
                      alt={`${module.title}. Photograph to come.`}
                      className="aspect-[21/9] w-full md:aspect-[16/10]"
                      sizes="(min-width: 768px) 280px, 100vw"
                    >
                      <span className="absolute bottom-3 left-3 text-sm text-paper/90">
                        Photograph to come
                      </span>
                    </MediaSlot>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
