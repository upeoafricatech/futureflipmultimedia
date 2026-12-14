"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { feeLabel, sessionTime, type Session } from "@/lib/programmes";
import { type MasterclassTopic } from "@/content/masterclass";
import { duration, easeOutExpo } from "@/lib/motion";
import { sectionTitleClass } from "@/lib/typography";
import { StageTabs } from "@/components/public/stage-tabs";

export function ClassStage({
  initialTopic,
  topics,
  sessions,
  unavailable,
}: {
  initialTopic?: string;
  sessions: Session[];
  unavailable: boolean;
  topics: readonly MasterclassTopic[];
}) {
  const reduceMotion = useReducedMotion();
  const [slug, setSlug] = useState(initialTopic ?? topics[0]?.slug ?? "");
  const topic = topics.find((item) => item.slug === slug) ?? topics[0];

  if (!topic) return null;
  const available = sessions.filter((c) => c.topic === topic.slug);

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

          <div className="mt-8 divide-y divide-paper/15 border-t border-paper/15">
            {available.length ? (
              available.map((c) => (
                <article key={c.id} className="space-y-3 py-6">
                  <p className="font-medium text-mic-gold">
                    {c.format === "live" ? "Live" : "YouTube"} ·{" "}
                    {sessionTime(c.starts_at)} · {feeLabel(c.fee, c.currency)}
                  </p>
                  <h4 className="text-2xl font-medium">{c.title}</h4>
                  <p className="text-muted">{c.summary}</p>
                  <Link
                    className="inline-flex min-h-12 items-center rounded-full bg-mic-gold px-6 font-semibold text-night"
                    href={"/dashboard/classes?session=" + c.id}
                  >
                    {c.full_class ? "Join waitlist" : "View & register"}
                  </Link>
                </article>
              ))
            ) : (
              <p className="pt-6 text-muted">
                {unavailable
                  ? "Sessions are temporarily unavailable."
                  : "No sessions are open for this topic yet."}
              </p>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
