"use client";

import { animate, motion } from "framer-motion";
import type { ReactNode } from "react";

export function ContestantRail({ children }: { children: ReactNode }) {
  return (
    <motion.ul
      className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-3 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:gap-6 [&::-webkit-scrollbar]:hidden"
      viewport={{ once: true, amount: 0.4 }}
      onViewportEnter={(entry) => {
        if (!entry) return;
        const { target } = entry;
        if (
          target.scrollWidth <= target.clientWidth ||
          target.scrollLeft !== 0 ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;

        // Move the portraits together without changing the user's scroll position.
        animate(
          target.querySelectorAll("details"),
          { x: [0, -28, 0] },
          { duration: 0.85, ease: "easeInOut" },
        );
      }}
    >
      {children}
    </motion.ul>
  );
}
