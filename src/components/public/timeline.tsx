"use client";

import { motion, useReducedMotion, useScroll } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { duration, easeOutExpo } from "@/lib/motion";

export type TimelineItem = {
  id: string;
  title: string;
  body: string;
  meta?: string;
  active?: boolean;
};

type TimelineProps = {
  items: TimelineItem[];
  className?: string;
  scrollFill?: boolean;
  orientation?: "vertical" | "horizontal" | "track";
};

function ScrollConnector() {
  const target = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start 55%", "end 55%"],
  });

  return (
    <span
      ref={target}
      aria-hidden
      className="absolute top-10 -bottom-10 w-0.5 bg-paper/15"
    >
      <motion.span
        className="block h-full origin-top bg-dance-violet motion-reduce:transform-none! motion-reduce:opacity-60"
        style={{ scaleY: scrollYProgress }}
      />
    </span>
  );
}

/**
 * Animated competition / programme timeline with progressive connector.
 * Highlight `active` only from real dates. Never invent a current stage.
 */
export function Timeline({
  items,
  className,
  scrollFill = false,
  orientation = "vertical",
}: TimelineProps) {
  const reduce = useReducedMotion();

  if (orientation === "track") {
    return (
      <ol
        className={cn(
          "relative grid gap-10 md:grid-cols-3 md:gap-8",
          className,
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute top-5 right-[8%] left-[8%] hidden h-px bg-gradient-to-r from-mic-gold/10 via-paper/35 to-mic-gold/10 md:block"
        />
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            className="relative"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{
              duration: duration.base,
              delay: index * 0.08,
              ease: easeOutExpo,
            }}
          >
            <span
              className={cn(
                "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border text-sm font-medium",
                item.active
                  ? "border-mic-gold bg-mic-gold text-night"
                  : "border-paper/30 bg-night text-paper",
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            {item.meta ? (
              <p className="mt-5 text-sm font-medium text-mic-gold">
                {item.meta}
              </p>
            ) : null}
            <h3 className="mt-3 text-xl font-medium tracking-tight text-paper">
              {item.title}
            </h3>
            <p className="mt-2 max-w-xs text-base leading-relaxed text-muted">
              {item.body}
            </p>
          </motion.li>
        ))}
      </ol>
    );
  }

  if (orientation === "horizontal") {
    return (
      <ol
        className={cn(
          "flex snap-x gap-4 overflow-x-auto pb-4 md:gap-6",
          className,
        )}
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            className="relative min-w-[240px] snap-start md:min-w-[280px]"
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold",
                  item.active
                    ? "border-mic-gold bg-mic-gold text-night"
                    : "border-paper/25 bg-studio text-muted",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              {index < items.length - 1 ? (
                <span className="h-px flex-1 bg-paper/15" aria-hidden />
              ) : null}
            </div>
            {item.meta ? (
              <p className="text-sm font-medium text-mic-gold">{item.meta}</p>
            ) : null}
            <h3 className="mt-1 font-display text-2xl text-paper">
              {item.title}
            </h3>
            <p className="mt-2 text-muted">{item.body}</p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className={cn("relative space-y-0", className)}>
      {items.map((item, index) => (
        <motion.li
          key={item.id}
          className="relative grid grid-cols-[40px_1fr] gap-4 pb-10 last:pb-0 md:gap-6"
          initial={reduce && !scrollFill ? false : { opacity: 0, x: -12 }}
          whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: duration.base,
            delay: index * 0.06,
            ease: easeOutExpo,
          }}
        >
          <div className="relative flex flex-col items-center">
            <span
              className={cn(
                "z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                item.active
                  ? scrollFill
                    ? "border-dance-violet bg-dance-violet text-night"
                    : "border-mic-gold bg-mic-gold text-night"
                  : "border-paper/25 bg-studio text-muted",
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            {index < items.length - 1 &&
              (scrollFill ? (
                <ScrollConnector />
              ) : (
                <span
                  className="absolute top-10 -bottom-10 w-px bg-gradient-to-b from-paper/30 to-paper/5"
                  aria-hidden
                />
              ))}
          </div>
          <div>
            {item.meta ? (
              <p
                className={cn(
                  "text-sm font-medium",
                  scrollFill ? "text-dance-violet" : "text-mic-gold",
                )}
              >
                {item.meta}
              </p>
            ) : null}
            <h3 className="mt-1 font-display text-3xl leading-none text-paper">
              {item.title}
            </h3>
            <p className="mt-3 max-w-2xl text-muted">{item.body}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
