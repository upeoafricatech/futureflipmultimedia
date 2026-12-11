"use client";

import { useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: ReactNode;
  className?: string;
  speedSeconds?: number;
};

/** Horizontal trending / channel ticker. Pauses for reduced motion. */
export function Marquee({
  children,
  className,
  speedSeconds = 28,
}: MarqueeProps) {
  const reduce = useReducedMotion();

  return (
    <div
      className={cn(
        "relative overflow-hidden border-y border-paper/10 bg-studio/40",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-max gap-10 py-4 whitespace-nowrap",
          !reduce && "animate-[ff-marquee_var(--ff-marquee-speed)_linear_infinite]",
        )}
        style={
          {
            ["--ff-marquee-speed" as string]: `${speedSeconds}s`,
          } as React.CSSProperties
        }
      >
        <div className="flex gap-10 px-5">{children}</div>
        {!reduce ? (
          <div className="flex gap-10 px-5" aria-hidden>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
