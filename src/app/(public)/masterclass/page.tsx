import { connection } from "next/server";
import { createPublicClient } from "@/lib/console-supabase/server";
import type { Metadata } from "next";
import Link from "next/link";
import { ClassStage } from "@/components/public/masterclass/class-stage";
import { Reveal } from "@/components/motion/reveal";
import { SmallHero } from "@/components/public/small-hero";
import { masterclassTopics } from "@/content/masterclass";
import {
  bodyLeadClass,
  sectionTitleClass,
  subsectionTitleClass,
} from "@/lib/typography";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/masterclass" },
  title: "The Skills Advantage Masterclass",
  description:
    "Hands-on classes in photography, audio-video editing, broadcast set-up, and AI workflows, built to take your content from raw capture to live broadcast.",
};

const audiences = [
  {
    title: "Creators & Social Media Managers",
    copy: "Looking to speed up production and improve visual and audio quality.",
  },
  {
    title: "Journalists & Media Students",
    copy: "Building hands-on technical skills in capture, editing, and live broadcast.",
  },
  {
    title: "Business Owners & Brand Builders",
    copy: "Bringing content creation and live streaming in-house.",
  },
] as const;

const textLink =
  "inline-flex min-h-12 items-center text-base font-semibold text-paper underline decoration-mic-gold decoration-2 underline-offset-[6px] transition-colors hover:text-mic-gold";

export default async function MasterclassPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const initialTopic = masterclassTopics.find((t) => t.slug === topic)?.slug;
  await connection();
  const catalogue =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      ? await createPublicClient().rpc("available_classes")
      : null;
  const open = catalogue?.data?.filter(
    (c) =>
      c.status === "open" &&
      !c.full_class &&
      (!initialTopic || c.topic === initialTopic),
  );
  const free = open?.find((c) => c.fee === 0 && c.format === "recorded");
  const selected =
    initialTopic ??
    free?.topic ??
    open?.[0]?.topic ??
    catalogue?.data?.[0]?.topic;
  return (
    <>
      <SmallHero
        align="center"
        divider
        title="The Skills Advantage Masterclass"
        description="Hands-on classes in photography, audio-video editing, broadcast set-up, and AI workflows, built to take your content from raw capture to live broadcast."
        actions={
          <div className="grid justify-items-center gap-3">
            {free && (
              <Link
                href={"/dashboard/classes?session=" + free.id}
                className="inline-flex min-h-12 max-w-xl items-center rounded-pill bg-mic-gold px-6 py-3 font-semibold text-night wrap-anywhere hover:bg-paper"
              >
                Free class · {free.title}
              </Link>
            )}
            <Link href="#classes" className={textLink}>
              See the classes
            </Link>
          </div>
        }
      />

      <section aria-labelledby="about-class-heading">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2
              id="about-class-heading"
              className={cn(sectionTitleClass, "mx-auto max-w-3xl text-center")}
            >
              What this training is
            </h2>
            <p
              className={cn(
                "mx-auto mt-6 max-w-3xl text-center",
                bodyLeadClass,
              )}
            >
              Practical, session-based training covering the full production
              pipeline: camera operation, photography, audio and video editing,
              live streaming, studio broadcast set-up, and AI-assisted
              workflows. Each class focuses on usable techniques you can apply
              immediately, whether you are setting up a live stream or cutting a
              final edit.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h3 className={cn(sectionTitleClass, "mt-16 text-center md:mt-20")}>
              Built for
            </h3>
            <ul className="mt-8 grid border-y border-paper/15 md:grid-cols-3">
              {audiences.map((item, index) => (
                <li
                  key={item.title}
                  className="border-b border-paper/15 py-8 last:border-b-0 md:border-b-0 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l"
                >
                  <p className="font-display text-4xl leading-none text-mic-gold">
                    0{index + 1}
                  </p>
                  <h4 className={cn(subsectionTitleClass, "mt-4 max-w-[16ch]")}>
                    {item.title}
                  </h4>
                  <p className="mt-3 max-w-xs text-base leading-relaxed text-muted">
                    {item.copy}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section
        id="classes"
        aria-labelledby="classes-heading"
        className="scroll-mt-28 border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 id="classes-heading" className={sectionTitleClass}>
              The classes
            </h2>
          </Reveal>
          <ClassStage
            key={selected}
            initialTopic={selected}
            topics={masterclassTopics}
            sessions={catalogue?.data ?? []}
            unavailable={!!catalogue?.error}
          />
        </div>
      </section>

      <section aria-labelledby="moderators-heading" className="bg-studio">
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-16 md:px-6 md:py-24">
          <Reveal>
            <h2 id="moderators-heading" className={sectionTitleClass}>
              Moderators
            </h2>
            <p className={`mt-4 max-w-2xl ${bodyLeadClass}`}>
              Meet the lead trainers behind the curriculum and the specialists
              guiding each session.
            </p>
          </Reveal>
          <ul className="mt-10 border-b border-paper/10">
            <li className="grid gap-3 border-t border-paper/10 py-8 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] md:items-start md:gap-12">
              <div>
                <p className="text-2xl font-medium tracking-tight text-paper">
                  Mamud Jalloh
                </p>
                <p className="mt-1 text-sm text-mic-gold">Lead trainer</p>
              </div>
              <p className="text-lg leading-relaxed text-muted">
                Oversees The Skills Advantage Masterclass, bringing practical
                experience in broadcast production, digital storytelling, and
                youth media training. Learn more about his background on the{" "}
                <Link
                  href="/about#mamud"
                  className="text-paper underline decoration-mic-gold decoration-2 underline-offset-[5px] transition-colors hover:text-mic-gold"
                >
                  About page
                </Link>
                .
              </p>
            </li>
            <li className="grid gap-3 border-t border-paper/10 py-8 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] md:items-start md:gap-12">
              <p className="text-2xl font-medium leading-snug tracking-tight text-paper">
                Session Moderators · Guest & Specialist Trainers
              </p>
              <p className="text-lg leading-relaxed text-muted">
                Individual free and paid sessions are led by working media
                practitioners. Specific moderators are announced as each new
                session opens for registration.
              </p>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
