"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { joinClassPath, type MasterclassTopic } from "@/content/masterclass";
import { duration, easeOutExpo } from "@/lib/motion";
import { sectionTitleClass } from "@/lib/typography";
import { StageTabs } from "@/components/public/stage-tabs";

export function ClassStage({
  topics,
}: {
  topics: readonly MasterclassTopic[];
}) {
  const reduceMotion = useReducedMotion();
  const [slug, setSlug] = useState(topics[0]?.slug ?? "");
  const topic = topics.find((item) => item.slug === slug) ?? topics[0];

  if (!topic) return null;

  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <div className="min-w-0 lg:sticky lg:top-28">
        <StageTabs
          label="Masterclass topics"
          tabs={topics}
          active={topic.slug}
          onChange={setSlug}
          panelId="class-panel"
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={topic.slug}
          role="tabpanel"
          id="class-panel"
          aria-labelledby={`class-panel-${topic.slug}`}
          tabIndex={0}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{
            duration: reduceMotion ? 0 : duration.base,
            ease: easeOutExpo,
          }}
          className="rounded-[20px] border border-paper/10 bg-studio px-6 py-8 md:px-10 md:py-10"
        >
          <h3 className={sectionTitleClass}>{topic.title}</h3>
          <dl className="mt-8 max-w-2xl space-y-6">
            <div>
              <dt className="text-sm font-medium text-mic-gold">
                What you learn
              </dt>
              <dd className="mt-2 text-lg text-muted">{topic.learn}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-mic-gold">
                What you gain
              </dt>
              <dd className="mt-2 text-lg text-muted">{topic.gain}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-2">
            <span className="rounded-full border border-paper/20 px-3 py-1 text-sm text-paper">
              Free sessions
            </span>
            <span className="rounded-full border border-mic-gold/40 px-3 py-1 text-sm text-mic-gold">
              Paid sessions
            </span>
          </div>
          <p className="mt-4 max-w-xl text-base text-muted">
            No session is open for this class yet. When the team publishes one,
            it will show here as free or paid. Joining needs a FutureFlip
            account. After you sign up, this class is the first place your
            dashboard opens.
          </p>
          <Link
            href={joinClassPath(topic.slug)}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-mic-gold px-6 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]"
          >
            Join this class
          </Link>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
