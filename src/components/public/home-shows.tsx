import Link from "next/link";
import { Mic } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { MediaSlot } from "@/components/public/media-slot";

const textLink =
  "inline-flex min-h-11 items-center gap-2 text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

const skills = [
  "Camera",
  "Photography",
  "Editing",
  "Live streaming",
  "Broadcast set-up",
  "AI tools",
] as const;

export function HomeShows() {
  return (
    <section
      id="shows"
      aria-label="Rap Rampage, Dance Plus, and The Skills Advantage Masterclass"
      className="scroll-mt-24"
    >
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-24 md:px-6 md:py-28">
        <Stagger className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12 md:gap-5">
          <StaggerItem className="md:col-span-7">
            <article className="relative flex flex-col overflow-hidden rounded-[var(--radius-media)] md:min-h-[36rem]">
              {/* Reserved for /lotties/rap-rampage.json. Show stills replace src. */}
              <MediaSlot
                src="/images/heroes/home.jpg"
                alt=""
                lottieSrc={null}
                sizes="(min-width: 768px) 58vw, 100vw"
                className="absolute inset-0 rounded-none"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-night via-night/88 to-night/35" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(245,184,46,0.2),transparent_42%)]" />
              </MediaSlot>
              <div className="relative z-10 p-6 md:p-8">
                <h2 className="text-[56px] leading-[0.86] text-paper md:text-[80px]">
                  Rap Rampage
                </h2>
                <p className="mt-3 font-display text-[25px] leading-none text-mic-gold">
                  Season 4
                </p>
                <p className="mt-5 max-w-md text-[20px] leading-snug text-pretty text-paper/90">
                  A rap competition that empowers young people through music and
                  fights drug abuse. It airs twice a week on Slik TV and Epic
                  Radio and streams live online.
                </p>
                <Link href="/rap-rampage" className={`${textLink} mt-2`}>
                  <Mic className="h-4 w-4" aria-hidden />
                  See Rap Rampage
                </Link>
              </div>
            </article>
          </StaggerItem>

          <StaggerItem className="md:col-span-5 md:self-start md:mt-10">
            <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-media)] bg-studio p-6 md:min-h-[28rem] md:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(167,139,250,0.35),transparent_70%)]"
              />
              <div className="relative">
                <h2 className="text-[48px] leading-[0.88] text-paper md:text-[64px]">
                  Dance Plus
                </h2>
                <p className="mt-3 font-display text-[25px] leading-none text-dance-violet">
                  2026-2027
                </p>
              </div>
              <div className="relative mt-8">
                <p className="max-w-sm text-[20px] leading-snug text-pretty text-muted">
                  A dance reality competition to discover, develop and showcase
                  dance talent across Sierra Leone, building to Awards Night in
                  February.
                </p>
                <Link href="/dance-plus" className={`${textLink} mt-2`}>
                  See Dance Plus
                </Link>
              </div>
            </article>
          </StaggerItem>

          <StaggerItem className="md:col-span-12">
            <article className="rounded-[var(--radius-media)] bg-stage px-6 py-8 md:px-10 md:py-10">
              <div className="grid items-end gap-6 lg:grid-cols-12">
                <h2 className="text-[40px] leading-[0.9] text-paper md:text-[56px] lg:col-span-7">
                  The Skills Advantage Masterclass
                </h2>
                <div className="lg:col-span-5">
                  <p className="text-[20px] leading-snug text-pretty text-muted">
                    Hands-on training led by Mamud Jalloh.
                  </p>
                  <Link href="/masterclass" className={`${textLink} mt-2`}>
                    Learn more
                  </Link>
                </div>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-2 font-display text-2xl text-paper/80">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="after:ml-3 after:text-mic-gold after:content-['·'] last:after:content-none"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
