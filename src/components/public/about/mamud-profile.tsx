import {
  AudioLines,
  Camera,
  Clapperboard,
  Monitor,
  Radio,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { MediaSlot } from "@/components/public/media-slot";
import { JoinButton } from "@/components/ui/join-button";

const phoneDisplay = "+232 79 04 51 09";
const phoneHref = "tel:+23279045109";
const whatsappHref = "https://wa.me/23279045109";

const experience = [
  {
    period: "2022 to Present",
    role: "CEO and Creative Director",
    org: "FutureFlip Multimedia",
    note: "Rap Rampage and Dance Plus",
  },
  {
    period: "2023 to Present",
    role: "Head of Production and Technical",
    org: "Slik TV and Epic Radio",
  },
  {
    period: "2023 to Present",
    role: "Head of Technical Production",
    org: "House of Stars (Seasons 1 to 3)",
    note: "live reality TV",
  },
  {
    period: "2019-2025",
    role: "Head of Control Room Television",
    org: "SLBC Channels 27 and 31",
    note: "national broadcaster",
  },
  {
    period: "2020-2022",
    role: "Producer and Head of Technical",
    org: "Big Sister Reality Show (Seasons 2 and 3)",
  },
  {
    period: "2018-2019",
    role: "Head of Programs",
    org: "Freetown Television Network",
  },
  {
    period: "2016-2018",
    role: "Camera Operator, Editor, Producer, Director",
    org: "AYV TV",
    note: "AYV Cypher, AYV Hit the Street",
  },
  {
    period: "2012-2015",
    role: "Visual Editor",
    org: "TFM (Senegal), GRTS (The Gambia), AIT",
  },
] as const;

const managed = [
  "Slik TV",
  "Epic Radio",
  "SLBC",
  "House of Stars",
  "FTN News",
  "Rap Rampage",
  "Dance Plus",
] as const;

const skills: readonly { label: string; icon: LucideIcon }[] = [
  { label: "Control room", icon: Monitor },
  { label: "Live streaming", icon: Radio },
  { label: "Video editing", icon: Clapperboard },
  { label: "Audio mixing", icon: AudioLines },
  { label: "Video switching", icon: Tv },
  { label: "Camera operation", icon: Camera },
];

const socialNetworks = ["Facebook", "Instagram", "Threads", "TikTok"] as const;

const linkClass =
  "inline-flex min-h-11 items-center font-display text-3xl tracking-tight text-paper underline-offset-4 transition-colors hover:text-mic-gold hover:underline";

export function MamudProfile() {
  return (
    <>
      <section aria-labelledby="bio-heading">
        <div className="mx-auto grid max-w-[var(--content-max)] items-center gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[minmax(240px,380px)_minmax(0,1fr)] lg:gap-16">
          <Reveal>
            <MediaSlot
              alt="Portrait of Mamud Jalloh. Photograph to come."
              className="aspect-[4/5] w-full"
              sizes="(min-width: 1024px) 380px, 100vw"
            >
              <span className="absolute bottom-4 left-4 text-sm text-paper">
                Photograph to come
              </span>
            </MediaSlot>
          </Reveal>
          <Reveal delay={0.08}>
            <h2
              id="bio-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Biography
            </h2>
            <div className="mt-6 max-w-2xl space-y-4 text-lg text-muted">
              <p>
                Mamud Jalloh is a broadcast and multimedia professional with
                over 15 years of experience across television, radio and digital
                media in Sierra Leone, The Gambia and Senegal. He is CEO and
                Creative Director of FutureFlip Multimedia, the production house
                behind Rap Rampage and Dance Plus, and has led as Head of
                Control Room Television at SLBC and Head of Production and
                Technical at Slik TV and Epic Radio.
              </p>
              <p>
                He uses media to amplify youth voices and drive civic
                engagement, and trains young broadcasters, technical staff and
                journalism students in practical skills. He works daily with
                Adobe Premiere Pro, Final Cut Pro, DaVinci Resolve, After
                Effects, CapCut, OBS Studio and vMix, and understands both
                traditional broadcast and the fast-moving world of TikTok,
                Instagram and YouTube. His approach covers how a story is built
                technically, and how it travels and connects with an audience
                online.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="experience-heading"
        className="border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="experience-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Experience
            </h2>
          </Reveal>
          <ol className="mt-10 border-l border-mic-gold/50">
            {experience.map((item) => (
              <li
                key={`${item.period}-${item.role}`}
                className="relative py-6 pl-8"
              >
                <span
                  aria-hidden
                  className="absolute top-8 left-0 size-2.5 -translate-x-1/2 rounded-full bg-mic-gold"
                />
                <p className="text-sm font-medium text-mic-gold">
                  {item.period}
                </p>
                <h3 className="mt-1 text-3xl leading-none text-paper md:text-4xl">
                  {item.role}
                </h3>
                <p className="mt-2 text-base text-paper">{item.org}</p>
                {"note" in item && item.note ? (
                  <p className="mt-1 text-base text-muted">{item.note}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="training-heading" className="bg-studio">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="training-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Training experience
            </h2>
            <p className="mt-6 max-w-3xl text-lg text-muted">
              Technical and media training for teams at Slik TV, Epic Radio,
              SLBC, House of Stars, Big Sister and Karima TV, and for journalism
              students at Fourah Bay College.
            </p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="managed-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="managed-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Social media managed
            </h2>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {managed.map((name) => (
                <li
                  key={name}
                  className="font-display text-3xl text-paper md:text-4xl"
                >
                  {name}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="skills-heading"
        className="border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="skills-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Skills
            </h2>
            <ul className="mt-8 border-b border-paper/10">
              {skills.map((skill) => {
                const Icon = skill.icon;
                return (
                  <li
                    key={skill.label}
                    className="flex items-center gap-4 border-t border-paper/10 py-4"
                  >
                    <Icon
                      aria-hidden
                      className="size-5 shrink-0 text-mic-gold"
                    />
                    <span className="font-display text-2xl text-paper md:text-3xl">
                      {skill.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="languages-heading" className="bg-studio">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="languages-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Languages
            </h2>
            <dl className="mt-8 flex flex-col gap-8 sm:flex-row sm:gap-20">
              <div>
                <dt className="font-display text-5xl leading-none text-paper md:text-6xl">
                  English
                </dt>
                <dd className="mt-2 text-base text-muted">Fluent</dd>
              </div>
              <div>
                <dt className="font-display text-5xl leading-none text-paper md:text-6xl">
                  Krio
                </dt>
                <dd className="mt-2 text-base text-muted">Fluent</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="work-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="work-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Mamud at work
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              Work photographs will sit here.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-5">
              <MediaSlot
                alt="Mamud Jalloh at work. Photograph to come."
                className="aspect-[3/4] sm:col-span-3"
                sizes="(min-width: 640px) 60vw, 100vw"
              >
                <span className="absolute bottom-4 left-4 text-sm text-paper">
                  Mamud at work
                </span>
              </MediaSlot>
              <div className="grid gap-3 sm:col-span-2">
                <MediaSlot
                  alt="Mamud Jalloh at work. Photograph to come."
                  className="aspect-[4/3]"
                  sizes="(min-width: 640px) 40vw, 100vw"
                >
                  <span className="absolute bottom-3 left-3 text-sm text-paper">
                    Photograph to come
                  </span>
                </MediaSlot>
                <MediaSlot
                  alt="Mamud Jalloh at work. Photograph to come."
                  className="aspect-[4/3]"
                  sizes="(min-width: 640px) 40vw, 100vw"
                >
                  <span className="absolute bottom-3 left-3 text-sm text-paper">
                    Photograph to come
                  </span>
                </MediaSlot>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="mamud-contact-heading"
        className="border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="mamud-contact-heading"
              className="text-4xl leading-none text-paper md:text-6xl"
            >
              Contact
            </h2>
            <dl className="mt-8 border-b border-paper/10">
              <div className="grid gap-1 border-t border-paper/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-sm text-muted">Phone</dt>
                <dd>
                  <a href={phoneHref} className={linkClass}>
                    {phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-t border-paper/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-sm text-muted">WhatsApp</dt>
                <dd>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {phoneDisplay}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-t border-paper/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-sm text-muted">Email</dt>
                <dd className="space-y-1 text-lg tracking-tight text-paper">
                  <a
                    href="mailto:info@futureflipmultimedia.com"
                    className="block hover:text-mic-gold"
                  >
                    info@futureflipmultimedia.com
                  </a>
                  <a
                    href="mailto:support@futureflipmultimedia.com"
                    className="block hover:text-mic-gold"
                  >
                    support@futureflipmultimedia.com
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-t border-paper/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-sm text-muted">Address</dt>
                <dd className="text-lg tracking-tight text-paper">
                  Blackhall Road, Freetown, Sierra Leone
                </dd>
              </div>
              <div className="grid gap-2 border-t border-paper/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                <dt className="text-sm text-muted">Social media</dt>
                <dd className="text-lg text-paper">
                  {socialNetworks.join(" · ")}. Links to be announced.
                </dd>
              </div>
            </dl>
            <p className="mt-8">
              <JoinButton href="/contact" size="md">
                Contact FutureFlip
              </JoinButton>
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
