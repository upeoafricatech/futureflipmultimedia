"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId, useRef } from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type StageTabsProps = {
  label: string;
  tabs: readonly { slug: string; title: string }[];
  active: string;
  onChange: (slug: string) => void;
  panelId: string;
};

export function StageTabs({
  label,
  tabs,
  active,
  onChange,
  panelId,
}: StageTabsProps) {
  const animationId = useId();
  const list = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      className="flex snap-x gap-1 overflow-x-auto rounded-control bg-pl-purple p-1 [color-scheme:dark] lg:flex-col"
    >
      {tabs.map(({ slug, title }, index) => (
        <button
          key={slug}
          id={panelId + "-" + slug}
          aria-controls={panelId}
          role="tab"
          type="button"
          aria-selected={active === slug}
          tabIndex={active === slug ? 0 : -1}
          onClick={() => onChange(slug)}
          onKeyDown={(event) => {
            const next = {
              ArrowRight: index + 1,
              ArrowDown: index + 1,
              ArrowLeft: index - 1,
              ArrowUp: index - 1,
              Home: 0,
              End: tabs.length - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            const target = (next + tabs.length) % tabs.length;
            onChange(tabs[target].slug);
            list.current?.querySelectorAll("button")[target]?.focus();
          }}
          className={cn(
            "relative z-10 inline-flex min-h-11 shrink-0 snap-start items-center rounded px-4 text-left text-sm font-semibold focus-visible:outline-offset-[-3px] lg:w-full",
            active === slug ? "text-pl-purple" : "text-paper hover:bg-paper/5",
          )}
        >
          {active === slug && (
            <motion.span
              layoutId={reduced ? undefined : animationId}
              className="absolute inset-0 -z-10 rounded bg-paper"
              transition={spring.snappy}
            />
          )}
          {title}
        </button>
      ))}
    </div>
  );
}
