"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/use-motion-preference";

const liveGreen = "#3ddc84";

type SeasonLiveCardProps = {
  seasonLabel: string;
  showLive: boolean;
  status: string;
  countdown: string;
  countdownLabel: string;
};

export function SeasonLiveCard({
  seasonLabel,
  showLive,
  status,
  countdown,
  countdownLabel,
}: SeasonLiveCardProps) {
  const reduce = usePrefersReducedMotion();
  const moving = showLive && !reduce;

  return (
    <div className="relative mt-8 overflow-hidden rounded-[26px] bg-[image:var(--join-gradient)] p-[1.5px] shadow-[0_22px_50px_rgba(0,0,0,0.35)]">
      <div className="relative overflow-hidden rounded-[24px] bg-night px-5 py-6 sm:px-8 sm:py-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_8%_0%,rgba(149,59,255,0.55),transparent_46%),radial-gradient(ellipse_at_96%_80%,rgba(255,140,0,0.38),transparent_42%),radial-gradient(ellipse_at_50%_120%,rgba(30,0,33,0.2),transparent_55%)]"
        />

        {moving ? (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-y-8 w-28 opacity-70 blur-2xl"
            style={{ background: "var(--join-gradient)" }}
            initial={{ x: "-40%" }}
            animate={{ x: "520%" }}
            transition={{
              duration: 4.2,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.8,
            }}
          />
        ) : null}

        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-4 top-1/2 h-36 w-36 -translate-y-1/2"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.85) 1px, transparent 1.3px)",
            backgroundSize: "12px 12px",
            maskImage:
              "radial-gradient(circle at center, #000 0%, transparent 68%)",
            opacity: 0.55,
          }}
          animate={
            moving ? { backgroundPositionX: ["0px", "48px"] } : undefined
          }
          transition={
            moving
              ? { duration: 6, repeat: Infinity, ease: "linear" }
              : undefined
          }
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-paper/70">Rap Rampage</p>
            <p className="mt-1 text-3xl font-medium tracking-tight text-paper md:text-4xl">
              {seasonLabel}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-3 text-sm font-medium">
              {showLive ? (
                <span
                  className="inline-flex items-center gap-2 rounded-full bg-black/30 px-2.5 py-1"
                  style={{ color: liveGreen }}
                >
                  <span className="relative flex size-2.5">
                    {moving ? (
                      <motion.span
                        aria-hidden
                        className="absolute inset-0 rounded-full"
                        style={{ backgroundColor: liveGreen }}
                        animate={{ scale: [1, 2.6], opacity: [0.75, 0] }}
                        transition={{
                          duration: 1.35,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                      />
                    ) : null}
                    <span
                      className="relative size-2.5 rounded-full"
                      style={{ backgroundColor: liveGreen }}
                    />
                  </span>
                  Show live
                </span>
              ) : (
                <span className="text-muted">Show closed</span>
              )}
              <span className="text-paper/70">{status}</span>
            </p>
          </div>

          <div className="sm:max-w-[16rem] sm:text-right">
            <p className="text-3xl font-medium tracking-tight text-paper md:text-4xl">
              {countdown}
            </p>
            <p className="mt-2 text-sm text-paper/70">{countdownLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
