"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";
import { showNav, type ShowNavId } from "./content";

type ShowTabsProps = {
  current: ShowNavId;
  onChange: (id: ShowNavId) => void;
};

export function ShowTabs({ current, onChange }: ShowTabsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative z-20 bg-gradient-to-b from-pl-purple via-night to-night">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-paper/20 to-transparent"
      />
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-4 md:px-6 md:py-5">
        <div
          role="tablist"
          aria-label="Rap Rampage sections"
          className="flex gap-1 overflow-x-auto rounded-lg bg-[#41054b] p-1"
        >
          {showNav.map((item) => {
            const active = item.id === current;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`rap-rampage-panel-${item.id}`}
                id={`rap-rampage-tab-${item.id}`}
                onClick={() => onChange(item.id)}
                className={cn(
                  "relative z-10 inline-flex min-h-9 shrink-0 items-center justify-center rounded px-3 text-sm font-semibold whitespace-nowrap transition-colors md:min-h-10 md:px-4",
                  active
                    ? "text-pl-purple"
                    : "text-paper hover:bg-paper/5",
                )}
              >
                {active && !reduceMotion ? (
                  <motion.span
                    layoutId="rap-rampage-show-tab"
                    className="absolute inset-0 -z-10 rounded bg-paper"
                    transition={spring.snappy}
                  />
                ) : null}
                {active && reduceMotion ? (
                  <span className="absolute inset-0 -z-10 rounded bg-paper" />
                ) : null}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
