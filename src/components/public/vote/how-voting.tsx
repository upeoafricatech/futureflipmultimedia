"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/use-motion-preference";
import { cn } from "@/lib/utils";

type Step = {
  title: string;
  body: string;
};

export function RulesWaveLink() {
  return (
    <Link
      href="/vote/rules"
      className="group inline-flex items-center gap-2 text-base font-medium text-paper underline decoration-paper/60 underline-offset-[6px] transition hover:decoration-paper"
    >
      Read the voting rules
      <ArrowRight
        className="size-4 transition duration-200 group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}

export function VoteSteps({ steps }: { steps: readonly Step[] }) {
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [reduce, steps.length]);

  const lit = reduce ? steps.length - 1 : active;

  return (
    <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
      <span
        aria-hidden
        className="pointer-events-none absolute top-5 right-[8%] left-[8%] hidden h-px bg-paper/15 md:block"
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-5 left-[8%] hidden h-px origin-left bg-mic-gold md:block"
        animate={{ width: `${(lit / Math.max(steps.length - 1, 1)) * 84}%` }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
      {steps.map((step, index) => {
        const reached = index <= lit;
        return (
          <li
            key={step.title}
            className="relative"
            aria-current={index === lit ? "step" : undefined}
          >
            <span
              className={cn(
                "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border text-sm font-medium transition duration-500",
                reached
                  ? "border-mic-gold bg-mic-gold text-night"
                  : "border-paper/15 bg-night text-paper/30",
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3
              className={cn(
                "mt-5 text-xl font-medium tracking-tight transition duration-500",
                reached ? "text-paper" : "text-paper/30",
              )}
            >
              {step.title}
            </h3>
            <p
              className={cn(
                "mt-2 max-w-xs text-base leading-relaxed transition duration-500",
                reached ? "text-muted" : "text-paper/25",
              )}
            >
              {step.body}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
